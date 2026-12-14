const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const signToken = (user) => {
  return jwt.sign(
    { id: user._id, name: user.name, role: user.role },
    process.env.SECRET_KEY,
    { expiresIn: process.env.JWT_EXPIRES_IN },
  );
};

exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  if (typeof password !== "string" || password.length < 8) {
    return next(new AppError("Password must be at least 8 characters", 400));
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError("Email already exists", 409));
  }

  const newUser = await User.create({
    name,
    email,
    passwordHash: password,
  });

  res.status(201).json({
    message: "Account created successfully",
    data: {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
    },
  });
});

exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, isDeleted: false }).select(
    "+passwordHash",
  );
  
  if (!user) {
    return next(new AppError("Invalid email or password", 401));
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);

  if (!isMatch) {
    return next(new AppError("Invalid email or password", 401));
  }

  const token = signToken(user);

  res.status(200).json({
    message: "Login successful",
    data: {
      token,
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

exports.myProfile = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
        addresses: req.user.addresses,
      },
    },
  });
});
