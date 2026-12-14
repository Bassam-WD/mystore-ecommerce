const express = require("express");
const router = express.Router();

const {
  createTestimonial,
  getApprovedTestimonials,
  getAllTestimonials,
  updateTestimonialApproval,
} = require("../controllers/testimonial.controller");

const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/authorize.middleware");

router.get("/", getApprovedTestimonials);

router.post("/", authanticate, authorize("User"), createTestimonial);

router.get("/admin", authanticate, authorize("Admin"), getAllTestimonials);

router.patch(
  "/admin/:id",
  authanticate,
  authorize("Admin"),
  updateTestimonialApproval,
);

module.exports = router;
