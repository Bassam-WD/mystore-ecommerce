const Category = require("../models/categories.model");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");


const validateProductCategory = asyncHandler(async (req, res, next) => {
    const subCategory = await Category.findById(req.body.categoryId)

    if (!subCategory || subCategory.isDeleted) {
       return next(new AppError("Category not found", 404))
    }

    if (!subCategory.parentId) {
        return next(new AppError("Product must belong to a subcategory", 400))
    }

    const mainCategory = await Category.findById(subCategory.parentId)
    if (!mainCategory || mainCategory.isDeleted) {
        return next(new AppError("Invalid main category", 400))
    }

    next()
})


module.exports = validateProductCategory;