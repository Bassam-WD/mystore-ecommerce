const Privacy = require("../models/privacy.model");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

exports.getPrivacy = asyncHandler(async (req, res, next) => {
  const privacy = await Privacy.findOne({ isDeleted: false });

  if (!privacy) {
    return next(new AppError("Privacy Policy not found", 404));
  }

  res.status(200).json({ data: privacy });
});

exports.createPrivacy = asyncHandler(async (req, res, next) => {
  const { content } = req.body;

  const existingPrivacy = await Privacy.findOne({ isDeleted: false });

  if (existingPrivacy) {
    return next(
      new AppError("Privacy Policy already exists. Use update instead.", 400),
    );
  }

  const privacy = await Privacy.create({ content });

  res.status(201).json({
    message: "Privacy Policy created successfully",
    data: privacy,
  });
});

exports.updatePrivacy = asyncHandler(async (req, res, next) => {
  const { content } = req.body;

  const privacy = await Privacy.findOneAndUpdate(
    { isDeleted: false },
    { content },
    { new: true, runValidators: true },
  );

  if (!privacy) {
    return next(new AppError("Privacy Policy not found", 404));
  }

  res.status(200).json({
    message: "Privacy Policy updated successfully",
    data: privacy,
  });
});

exports.deletePrivacy = asyncHandler(async (req, res, next) => {
  const privacy = await Privacy.findOneAndUpdate(
    { isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );

  if (!privacy) {
    return next(new AppError("Privacy Policy not found", 404));
  }

  res.status(200).json({
    message: "Privacy Policy deleted successfully",
  });
});
