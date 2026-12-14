const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  name: { type: String, required: true, trim: true },
  price: { type: Number, min: 0, required: true },
  quantity: {
    type: Number,
    min: 1,
    required: true,
    validate: Number.isInteger,
  },
});

const shippingAddressSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, required: true },
    address: { type: String, trim: true, required: true },
    phone: { type: String, trim: true, required: true },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: {
      type: [itemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "Order must contain at least one item",
      },
    },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: [
        "pending",
        "preparing",
        "shipped",
        "delivered",
        "rejected",
        "cancelledByUser",
        "cancelledByAdmin",
        "refunded",
      ],
      default: "pending",
    },
    shippingAddress: {
      type: shippingAddressSchema,
      required: true,
    },
    stockRestored: { type: Boolean, default: false },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", orderSchema);
