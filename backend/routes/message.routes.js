const express = require("express");
const router = express.Router();

const {
  createMessage,
  getAllMessages,
  getMessageById,
  updateMessageStatus,
} = require("../controllers/message.controller");

const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/authorize.middleware");

router.post("/", createMessage);

router.get("/", authanticate, authorize("Admin"), getAllMessages);

router.get("/:id", authanticate, authorize("Admin"), getMessageById);

router.patch(
  "/:id/status",
  authanticate,
  authorize("Admin"),
  updateMessageStatus,
);

module.exports = router;
