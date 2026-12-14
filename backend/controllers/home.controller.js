const Product = require("../models/product.model");
const Settings = require("../models/settings.model");
const asyncHandler = require("../utils/asyncHandler");

exports.getHomePageData = asyncHandler(async (req, res, next) => {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = await Settings.create({});
  }

  const currentSeason = settings.currentSeason;

 
  const commonFilter = {
    isDeleted: false,
    isAvailable: true,
    season: {
      $in: [currentSeason, "all"],
    },
  };

  const newArrivals = await Product.find({
    ...commonFilter,
    isNewArrival: true,
  });

  const bestSellers = await Product.find({
    ...commonFilter,
    isBestSeller: true,
  });

  res.status(200).json({
    message: "Homepage data fetched successfully",
    data: {
      currentSeason,
      newArrivals,
      bestSellers,
    },
  });
});
