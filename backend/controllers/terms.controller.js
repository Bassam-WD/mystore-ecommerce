const Terms = require("../models/terms.model");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

exports.getTerms = asyncHandler(async (req, res, next) => {
  const terms = await Terms.findOne({ isDeleted: false });

  if (!terms) {
    return next(new AppError("Terms not found", 404));
  }

  res.status(200).json({
    data: terms,
  });
});

exports.createTerms = asyncHandler(async (req, res, next) => {
  const { content } = req.body;

  const existingTerms = await Terms.findOne({ isDeleted: false });

  if (existingTerms) {
    return next(new AppError("Terms already exist. Use update instead.", 400));
  }

  const terms = await Terms.create({ content });

  res.status(201).json({
    message: "Terms created successfully",
    data: terms,
  });
});

exports.updateTerms = asyncHandler(async (req, res, next) => {
  const { content } = req.body;

  const terms = await Terms.findOneAndUpdate(
    { isDeleted: false },
    { content },
    { new: true, runValidators: true },
  );
  

  if (!terms) {
    return next(new AppError("Terms not found", 404));
  }

  res.status(200).json({
    message: "Terms updated successfully",
    data: terms,
  });
});

exports.deleteTerms = asyncHandler(async (req, res, next) => {
  const terms = await Terms.findOneAndUpdate(
    { isDeleted: false },
    {
      isDeleted: true,
      deletedAt: new Date(),
    },
    { new: true },
  );

  if (!terms) {
    return next(new AppError("Terms not found", 404));
  }

  res.status(200).json({
    message: "Terms deleted successfully",
  });
});
