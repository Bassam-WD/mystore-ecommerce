const FAQ = require("../models/faq.model");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

exports.getAllFAQs = asyncHandler(async (req, res, next) => {
  const faqs = await FAQ.find({ isDeleted: false }).sort({
    createdAt: -1,
  });

  res.status(200).json({
    results: faqs.length,
    data: faqs,
  });
});

exports.createFAQ = asyncHandler(async (req, res, next) => {
  const { question, answer } = req.body;

  const faq = await FAQ.create({
    question,
    answer,
  });

  res.status(201).json({
    message: "FAQ created successfully",
    data: faq,
  });
});

exports.updateFAQ = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { question, answer } = req.body;

  const faq = await FAQ.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { question, answer },
    { new: true, runValidators: true },
  );

  if (!faq) {
    return next(new AppError("FAQ not found", 404));
  }

  res.status(200).json({
    message: "FAQ updated successfully",
    data: faq,
  });
});

exports.deleteFAQ = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const faq = await FAQ.findOneAndUpdate(
    { _id: id, isDeleted: false },
    {
      isDeleted: true,
      deletedAt: new Date(),
    },
    { new: true },
  );

  if (!faq) {
    return next(new AppError("FAQ not found", 404));
  }

  res.status(200).json({
    message: "FAQ deleted successfully",
  });
});
