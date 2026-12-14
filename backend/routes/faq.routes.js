const express = require("express");
const router = express.Router();

const {
  getAllFAQs,
  createFAQ,
  updateFAQ,
  deleteFAQ,
} = require("../controllers/faq.controller");

const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/authorize.middleware");

router.get("/", getAllFAQs);

router.post("/", authanticate, authorize("Admin"), createFAQ);

router.patch("/:id", authanticate, authorize("Admin"), updateFAQ);

router.delete("/:id", authanticate, authorize("Admin"), deleteFAQ);

module.exports = router;
