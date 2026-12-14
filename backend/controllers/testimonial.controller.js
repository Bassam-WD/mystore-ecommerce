
const Testimonial = require("../models/testimonial.model");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

// Customer: Add testimonial
exports.createTestimonial = asyncHandler(async (req, res, next) => {
  const { rating, comment } = req.body;

  if (!rating || !comment) {
    return next(new AppError("Rating and comment are required", 400));
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return next(new AppError("Rating must be between 1 and 5", 400));
  }

  const testimonial = await Testimonial.create({
    user: req.user._id,
    rating,
    comment,
  });

  res.status(201).json({
    message: "Testimonial submitted successfully. Waiting for approval.",
    data: testimonial,
  });
});

// Public: Get approved testimonials
exports.getApprovedTestimonials = asyncHandler(async (req, res, next) => {
  const testimonials = await Testimonial.find({
    isApproved: true,
  })
    .populate("user", "name")
    .sort({ createdAt: -1 });

  res.status(200).json({
    results: testimonials.length,
    data: testimonials,
  });
});

// Admin: Get all testimonials
exports.getAllTestimonials = asyncHandler(async (req, res, next) => {
  const testimonials = await Testimonial.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    results: testimonials.length,
    data: testimonials,
  });
});

// Admin: Approve or reject testimonial
exports.updateTestimonialApproval = asyncHandler(
  async (req, res, next) => {
    const { isApproved } = req.body;
    const { id } = req.params;

    if (typeof isApproved !== "boolean") {
      return next(
        new AppError("isApproved must be true or false", 400)
      );
    }

    const testimonial = await Testimonial.findByIdAndUpdate(
      id,
      { isApproved },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!testimonial) {
      return next(new AppError("Testimonial not found", 404));
    }

    res.status(200).json({
      message: isApproved
        ? "Testimonial approved successfully"
        : "Testimonial rejected successfully",
      data: testimonial,
    });
  }
);
