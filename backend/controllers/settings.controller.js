
const Settings = require("../models/settings.model");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");


exports.getStoreSettings = asyncHandler(async (req, res, next) => {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = await Settings.create({});
  }

  res.status(200).json({
    message: "Store settings fetched successfully",
    data: settings,
  });
});

exports.updateCurrentSeason = asyncHandler(async (req, res, next) => {
  const { currentSeason } = req.body;

  if (!currentSeason) {
    return next(new AppError("Current season is required", 400));
  }

  const allowedSeasons = ["summer", "winter"];

  if (!allowedSeasons.includes(currentSeason)) {
    return next(new AppError("Invalid season", 400));
  }

  const settings = await Settings.findOneAndUpdate(
    {},
    {
      $set: { currentSeason },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  res.status(200).json({
    message: "Current season updated successfully",
    data: settings,
  });
});
