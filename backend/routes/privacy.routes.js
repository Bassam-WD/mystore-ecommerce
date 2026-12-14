const express = require("express");
const router = express.Router();

const {
  getPrivacy,
  createPrivacy,
  updatePrivacy,
  deletePrivacy,
} = require("../controllers/privacy.controller");

const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/authorize.middleware");

router.get("/", getPrivacy);

router.post("/", authanticate, authorize("Admin"), createPrivacy);
router.patch("/", authanticate, authorize("Admin"), updatePrivacy);
router.delete("/", authanticate, authorize("Admin"), deletePrivacy);

module.exports = router;
