const Category = require("../models/Category.model");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const slugify = require("../utils/slugify");

exports.getMainCategories = asyncHandler(async (req, res, next) => {
  const mainCategories = await Category.find({
    parentId: null,
    isDeleted: false,
  });

  res.status(200).json({ message: "Main Categories", data: mainCategories });
});

exports.getSubCategories = asyncHandler(async (req, res, next) => {
  const { slug } = req.params;

  const category = await Category.findOne({
    slug,
    parentId: null,
    isDeleted: false,
  });

  if (!category) {
    return next(new AppError("Main Category not found", 404));
  }

  const subCategories = await Category.find({
    parentId: category._id,
    isDeleted: false,
  });

  res.status(200).json({
    message: "Sub Categories",
    data: subCategories,
  });
});

exports.addCategory = asyncHandler(async (req, res, next) => {
  const { name, parentId } = req.body;

  const exists = await Category.exists({
    slug: slugify(name || ""),
    parentId: parentId || null,
    isDeleted: false,
  });

  if (exists) {
    return next(
      new AppError("A category with this name already exists here", 409),
    );
  }

  const newCategory = await Category.create({
    name,
    parentId: parentId || null,
  });

  res.status(201).json({
    message: "Category Added",
    data: newCategory,
  });
});

exports.updateCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name } = req.body;

  const category = await Category.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  category.name = name;

  await category.save();

  res.status(200).json({
    message: "Category Updated",
    data: category,
  });
});

exports.deleteCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const category = await Category.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  const haveSubCategories = await Category.exists({
    parentId: id,
    isDeleted: false,
  });

  if (haveSubCategories) {
    return next(
      new AppError("Can't delete category because it has subcategories", 400),
    );
  }

  category.isDeleted = true;
  await category.save();
  res.status(200).json({
    message: "Category Deleted Successfully",
  });
});
