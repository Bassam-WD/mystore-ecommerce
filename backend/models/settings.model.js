const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    currentSeason: {
      type: String,
      enum: ["summer", "winter"],
      required: true,
      default: "winter",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Settings", settingsSchema);
