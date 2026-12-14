const mongoose = require("mongoose");
const Order = require("../models/order.model");
const Product = require("../models/product.model");
const User = require("../models/user.model");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const allowedStatuses = [
  "pending",
  "preparing",
  "shipped",
  "delivered",
  "rejected",
  "cancelledByUser",
  "cancelledByAdmin",
  "refunded",
];

const restoreStockStatuses = [
  "rejected",
  "cancelledByUser",
  "cancelledByAdmin",
  "refunded",
];

// Create Order
exports.createOrder = asyncHandler(async (req, res, next) => {
  const { items, shippingAddress } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return next(new AppError("Invalid order items", 400));
  }

  const invalidItem = items.some(
    (item) =>
      !item ||
      !mongoose.isValidObjectId(item.product) ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0,
  );

  if (invalidItem) {
    return next(new AppError("Invalid order item", 400));
  }

  const productIds = items.map((item) => item.product.toString());

  if (new Set(productIds).size !== productIds.length) {
    return next(new AppError("Duplicate products in order items", 400));
  }

  if (!shippingAddress) {
    return next(new AppError("Shipping address is required", 400));
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const products = await Product.find({
      _id: { $in: productIds },
      isDeleted: false,
      isAvailable: true,
    }).session(session);

    if (products.length !== items.length) {
      throw new AppError("Some products are unavailable or not found", 404);
    }

    const insufficientProducts = products.filter((product) => {
      const item = items.find(
        (item) => item.product.toString() === product._id.toString(),
      );

      return product.qty < item.quantity;
    });

    if (insufficientProducts.length > 0) {
      throw new AppError("Some products have insufficient stock", 400);
    }

    const orderItems = products.map((product) => {
      const item = items.find(
        (item) => item.product.toString() === product._id.toString(),
      );

      return {
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      };
    });

    const totalAmount = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    // Deduct stock
    for (const item of orderItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isDeleted: false,
          isAvailable: true,
          qty: { $gte: item.quantity },
        },
        {
          $inc: { qty: -item.quantity },
        },
        {
          new: true,
          session,
        },
      );

      if (!updatedProduct) {
        throw new AppError(`Insufficient stock for product: ${item.name}`, 400);
      }
    }

    const order = new Order({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      totalAmount,
    });

    await order.save({ session });

    await User.updateOne(
      {
        _id: req.user._id,
        addresses: {
          $not: {
            $elemMatch: {
              address: order.shippingAddress.address,
              phone: order.shippingAddress.phone,
            },
          },
        },
      },
      {
        $push: {
          addresses: {
            label: order.shippingAddress.label,
            address: order.shippingAddress.address,
            phone: order.shippingAddress.phone,
          },
        },
      },
      { session },
    );

    await session.commitTransaction();

    res.status(201).json({
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    return next(error);
  } finally {
    await session.endSession();
  }
});

// Get My Orders
exports.getMyOrders = asyncHandler(async (req, res, next) => {
  const orders = await Order.find({
    user: req.user._id,
  }).sort({ createdAt: -1 });

  res.status(200).json({
    message: "Your Orders",
    results: orders.length,
    data: orders,
  });
});

// Get Order By ID
exports.getOrderById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return next(new AppError("Invalid order ID", 400));
  }

  const filter =
    req.user.role === "Admin" ? { _id: id } : { _id: id, user: req.user._id };

  const order = await Order.findOne(filter);

  if (!order) {
    return next(new AppError("Order not found", 404));
  }

  res.status(200).json({
    message: "Your Order",
    data: order,
  });
});

// Get All Orders (Admin)
exports.getAllOrders = asyncHandler(async (req, res, next) => {
  const { status = "pending", page = 1 } = req.query;

  const pageNumber = Number(page);

  if (!Number.isInteger(pageNumber) || pageNumber < 1) {
    return next(new AppError("Invalid page number", 400));
  }

  if (!allowedStatuses.includes(status)) {
    return next(new AppError("Invalid order status", 400));
  }

  const filter = { status };
  const limit = 10;
  const skip = (pageNumber - 1) * limit;

  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const totalOrders = await Order.countDocuments(filter);

  res.status(200).json({
    message: "All Orders",
    results: orders.length,
    totalOrders,
    currentPage: pageNumber,
    totalPages: Math.ceil(totalOrders / limit),
    data: orders,
  });
});

// Update Order Status (Admin)
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    return next(new AppError("Invalid order ID", 400));
  }

  if (!allowedStatuses.includes(status)) {
    return next(new AppError("Invalid order status", 400));
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const order = await Order.findById(id).session(session);

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    if (restoreStockStatuses.includes(status) && !order.stockRestored) {
      for (const item of order.items) {
        const product = await Product.findByIdAndUpdate(
          item.product,
          {
            $inc: { qty: item.quantity },
          },
          { session },
        );

        if (!product) {
          throw new AppError(`Product not found: ${item.name}`, 404);
        }
      }

      order.stockRestored = true;
    }

    order.status = status;

    await order.save({ session });

    await session.commitTransaction();

    res.status(200).json({
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    return next(error);
  } finally {
    await session.endSession();
  }
});

// Cancel My Order
exports.cancelMyOrder = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return next(new AppError("Invalid order ID", 400));
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const order = await Order.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
        status: "pending",
        stockRestored: false,
      },
      {
        $set: {
          status: "cancelledByUser",
          stockRestored: true,
        },
      },
      {
        new: true,
        session,
      },
    );

    if (!order) {
      throw new AppError("Order not found or cannot be cancelled", 404);
    }

    for (const item of order.items) {
      const product = await Product.findByIdAndUpdate(
        item.product,
        {
          $inc: { qty: item.quantity },
        },
        { session },
      );

      if (!product) {
        throw new AppError(`Product not found: ${item.name}`, 404);
      }
    }

    await session.commitTransaction();

    res.status(200).json({
      message: "Order cancelled successfully",
      data: order,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    return next(error);
  } finally {
    await session.endSession();
  }
});

// Cancel Order By Admin
exports.cancelOrderByAdmin = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return next(new AppError("Invalid order ID", 400));
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const order = await Order.findOneAndUpdate(
      {
        _id: id,
        status: { $in: ["pending", "preparing"] },
        stockRestored: false,
      },
      {
        $set: {
          status: "cancelledByAdmin",
          stockRestored: true,
        },
      },
      {
        new: true,
        session,
      },
    );

    if (!order) {
      throw new AppError("Order not found or cannot be cancelled", 400);
    }

    for (const item of order.items) {
      const product = await Product.findByIdAndUpdate(
        item.product,
        {
          $inc: { qty: item.quantity },
        },
        { session },
      );

      if (!product) {
        throw new AppError(`Product not found: ${item.name}`, 404);
      }
    }

    await session.commitTransaction();

    res.status(200).json({
      message: "Order cancelled by admin successfully",
      data: order,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    return next(error);
  } finally {
    await session.endSession();
  }
});
