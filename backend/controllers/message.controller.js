const Message = require("../models/message.model");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

exports.createMessage = asyncHandler(async (req, res, next) => {
  const { name, email, subject, message } = req.body;

  const contactMessage = await Message.create({
    name,
    email,
    subject,
    message,
  });

  res.status(201).json({
    message: "Message sent successfully",
    data: contactMessage,
  });
});

exports.getAllMessages = asyncHandler(async (req, res, next) => {
  const { status } = req.query;

  const filter = {};

  if (status) {
    if (!["read", "unread"].includes(status)) {
      return next(new AppError("Invalid message status", 400));
    }

    filter.status = status;
  }

  const messages = await Message.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    results: messages.length,
    data: messages,
  });
});

exports.getMessageById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const message = await Message.findById(id);

  if (!message) {
    return next(new AppError("Message not found", 404));
  }

  res.status(200).json({
    data: message,
  });
});

exports.updateMessageStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  const { id } = req.params;

  if (!["read", "unread"].includes(status)) {
    return next(new AppError("Status must be read or unread", 400));
  }

  const message = await Message.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true },
  );

  if (!message) {
    return next(new AppError("Message not found", 404));
  }

  res.status(200).json({
    message: "Message status updated successfully",
    data: message,
  });
});
