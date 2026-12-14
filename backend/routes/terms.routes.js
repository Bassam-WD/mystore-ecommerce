const express = require("express");
const router = express.Router();

const {
  getTerms,
  createTerms,
  updateTerms,
  deleteTerms,
} = require("../controllers/terms.controller");

const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/authorize.middleware");

router.get("/", getTerms);

router.post("/", authanticate, authorize("Admin"), createTerms);
router.patch("/", authanticate, authorize("Admin"), updateTerms);
router.delete("/", authanticate, authorize("Admin"), deleteTerms);

module.exports = router;
