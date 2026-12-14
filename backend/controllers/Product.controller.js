const mongoose = require("mongoose");
const Product = require("../models/product.model.js");
const Category = require("../models/Category.model");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

exports.getProducts = asyncHandler(async (req, res, next) => {
  const { categoryId, minPrice, maxPrice, search, sort } = req.query;
  const page = parseInt(req.query.page) || 1;
  const limit = 8;
  const skip = (page - 1) * limit;

  const filter = {
    isDeleted: false,
    isAvailable: true,
  };

  // filterting && Searching
  if (categoryId) {
    if (!mongoose.isValidObjectId(categoryId)) {
      return next(new AppError("Invalid category id", 400));
    }
    const subcategories = await Category.find({
      parentId: categoryId,
      isDeleted: false,
    }).select("_id");
    filter.categoryId = subcategories.length
      ? { $in: subcategories.map((subcategory) => subcategory._id) }
      : categoryId;
  }
  if (minPrice !== undefined) {
    filter.price = {
      ...filter.price,
      $gte: Number(minPrice),
    };
  }

  if (maxPrice !== undefined) {
    filter.price = {
      ...filter.price,
      $lte: Number(maxPrice),
    };
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  // sorting
  let sortOption = { createdAt: -1 };
  switch (sort) {
    case "price":
      sortOption.price = 1;
      break;

    case "-price":
      sortOption.price = -1;
      break;

    case "name":
      sortOption.name = 1;
      break;

    case "-name":
      sortOption.name = -1;
      break;

    case "newest":
      sortOption.createdAt = -1;
      break;

    case "oldest":
      sortOption.createdAt = 1;
      break;
  }

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limit),

    Product.countDocuments(filter),
  ]);

  return res.status(200).json({
    message: products.length ? "All Products" : "No products found",
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalResults: total,
    data: products,
  });
});

exports.getAdminProducts = asyncHandler(async (req, res, next) => {
  const { search } = req.query;
  const page = parseInt(req.query.page) || 1;
  const limit = 8;
  const skip = (page - 1) * limit;

  const filter = { isDeleted: false };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const [products, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return res.status(200).json({
    message: products.length ? "All Products" : "No products found",
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalResults: total,
    data: products,
  });
});

exports.getProductBySlug = asyncHandler(async (req, res, next) => {
  const product = await Product.findOne({
    slug: req.params.slug,
    isDeleted: false,
  });

  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  res.status(200).json({
    message: "Product found",
    data: product,
  });
});

exports.addProduct = asyncHandler(async (req, res, next) => {
  const images = req.files?.map((file) => file.filename);

  const product = await Product.create({ ...req.body, images });

  res.status(201).json({
    message: "Product added successfully",
    data: product,
  });
});

exports.editProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const data = req.body;

  const productUpdated = await Product.findOneAndUpdate(
    { _id: id },
    { $set: data }, // $set operator updates only the specified fields sent in the request body
    {
      new: true,
      runValidators: true,
    },
  );

  if (!productUpdated) {
    return next(new AppError("Product not found", 404));
  }

  res.status(200).json({
    message: `Product ${productUpdated.name} Updated successfully`,
    data: {
      product: productUpdated,
    },
  });
});

exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const productDeleted = await Product.findOneAndUpdate(
    { _id: id },
    { isDeleted: true },
    { new: true },
  );

  if (!productDeleted) {
    return next(new AppError("Product not found", 404));
  }

  res.status(200).json({
    message: `Product ${productDeleted.name} deleted successfully`,
    data: {
      product: productDeleted,
    },
  });
});
