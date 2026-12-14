const express = require("express");
const router = express.Router();

const {
  addToCart,
  getMyCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
} = require("../controllers/cart.controller");

const { authanticate } = require("../middlewares/auth.middleware");

router.use(authanticate); // All cart routes require login

router.get("/", getMyCart);
router.post("/", addToCart);
router.patch("/:productId", updateCartQuantity);
router.delete("/:productId", removeFromCart);
router.delete("/", clearCart);

module.exports = router;
