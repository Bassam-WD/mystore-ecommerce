const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelMyOrder,
  cancelOrderByAdmin,
} = require("../controllers/order.controller");

const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/authorize.middleware");

console.log("authanticate:", typeof authanticate);
console.log("createOrder:", typeof createOrder);

// Create Order
router.post("/", authanticate, createOrder);
// Get My Orders
router.get("/my-orders", authanticate, getMyOrders);

// Get All Orders (Admin only)
router.get("/", authanticate, authorize("Admin"), getAllOrders);

// Update Order Status (Admin only)
router.patch(
  "/:id/status",
  authanticate,
  authorize("Admin"),
  updateOrderStatus,
);

// Cancel Order by Admin
router.patch(
  "/:id/cancel-by-admin",
  authanticate,
  authorize("Admin"),
  cancelOrderByAdmin,
);

// Cancel Order by User
router.patch("/:id/cancel", authanticate, authorize("User"), cancelMyOrder);

// Get Order Details
router.get("/:id", authanticate, getOrderById);

module.exports = router;
