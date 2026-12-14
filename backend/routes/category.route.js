const express = require("express");
const router = express.Router();
const {
  getMainCategories,
  getSubCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/Category.controller");
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/authorize.middleware");

router.get("/", getMainCategories);
router.get("/:slug/subcategories", getSubCategories);
router.post("/", authanticate, authorize("Admin"), addCategory);
router.patch("/:id", authanticate, authorize("Admin"), updateCategory);
router.delete("/:id", authanticate, authorize("Admin"), deleteCategory);

module.exports = router;
