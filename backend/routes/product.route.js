const express = require("express");
const { upload } = require("../middlewares/upload.middleware");
const {
  getProducts,
  getAdminProducts,
  getProductBySlug,
  addProduct,
  editProduct,
  deleteProduct,
} = require("../controllers/Product.controller");
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/authorize.middleware");

const router = express.Router();

router.get("/", getProducts);
router.get("/admin", authanticate, authorize("Admin"), getAdminProducts);
router.get("/:slug", getProductBySlug);
router.post(
  "/",
  authanticate,
  authorize("Admin"),
  upload.array("images", 5),
  addProduct,
);
router.patch("/:id", authanticate, authorize("Admin"), editProduct);
router.delete("/:id", authanticate, authorize("Admin"), deleteProduct);

module.exports = router;
