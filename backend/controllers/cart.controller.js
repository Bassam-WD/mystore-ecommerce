const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

exports.addToCart = asyncHandler(async (req, res, next) => {
  const { productId, quantity } = req.body;
  const userId = req.user._id;

  if (!Number.isInteger(quantity) || quantity < 1) {
    return next(new AppError("Invalid quantity", 400));
  }

  const product = await Product.findOne({
    _id: productId,
    isDeleted: false,
    isAvailable: true,
  });

  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  if (product.qty < quantity) {
    return next(new AppError("Not enough stock", 400));
  }

  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [],
    });
  }

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId,
  );

  if (existingItem) {
    if (product.qty < existingItem.quantity + quantity) {
      return next(new AppError("Not enough stock", 400));
    }

    existingItem.quantity += quantity;
    existingItem.price = product.price;
  } else {
    cart.items.push({
      product: product._id,
      quantity,
      price: product.price,
    });
  }

  await cart.save();

  res.status(200).json({
    message: "Product added to cart successfully",
    data: cart,
  });
});

exports.getMyCart = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;

  const cart = await Cart.findOne({ user: userId }).populate(
    "items.product",
    "name slug images price qty isAvailable isDeleted",
  );

  if (!cart) {
    return res.status(200).json({
      message: "Cart is empty",
      results: 0,
      data: { items: [] },
      priceChanges: [],
    });
  }

  const priceChanges = [];

  cart.items.forEach((item) => {
    const currentPrice = item.product.price;

    if (item.price !== currentPrice) {
      priceChanges.push({
        productId: item.product._id,
        name: item.product.name,
        oldPrice: item.price,
        newPrice: currentPrice,
      });

      item.price = currentPrice;
    }
  });

  if (priceChanges.length > 0) {
    await cart.save();
  }

  res.status(200).json({
    message: "Your Cart ",
    results: cart.items.length,
    data: cart,
    priceChanges,
  });
});

exports.removeFromCart = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const userId = req.user._id;

  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    return next(new AppError("Cart not found", 404));
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId,
  );

  if (itemIndex === -1) {
    return next(new AppError("Product not found in cart", 404));
  }

  cart.items.splice(itemIndex, 1);

  await cart.save();

  res.status(200).json({
    message: "Product removed from cart successfully",
    data: cart,
  });
});

exports.clearCart = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;

  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    return next(new AppError("Cart not found", 404));
  }

  cart.items = [];

  await cart.save();

  res.status(200).json({
    message: "Cart cleared successfully",
    data: cart,
  });
});

exports.updateCartQuantity = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const userId = req.user._id;

  if (!Number.isInteger(quantity) || quantity < 1) {
    return next(new AppError("Invalid quantity", 400));
  }

  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    return next(new AppError("Cart not found", 404));
  }

  const item = cart.items.find((item) => item.product.toString() === productId);

  if (!item) {
    return next(new AppError("Product not found in cart", 404));
  }

  const product = await Product.findOne({
    _id: productId,
    isDeleted: false,
    isAvailable: true,
  });

  if (!product) {
    return next(new AppError("Product is not available", 404));
  }

  if (product.qty < quantity) {
    return next(new AppError("Not enough stock", 400));
  }

  item.quantity = quantity;
  item.price = product.price;

  await cart.save();

  res.status(200).json({
    message: "Cart updated successfully",
    data: cart,
  });
});
