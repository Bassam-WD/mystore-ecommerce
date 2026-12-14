const express = require("express");
const router = express.Router();

const {
  getStoreSettings,
  updateCurrentSeason,
} = require("../controllers/settings.controller");

const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/authorize.middleware");

// Admin routes
router.get("/", authanticate, authorize("Admin"), getStoreSettings);

router.patch("/season", authanticate, authorize("Admin"), updateCurrentSeason);

module.exports = router;
