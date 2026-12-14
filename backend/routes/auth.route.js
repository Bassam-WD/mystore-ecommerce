const express = require("express");
const router = express.Router();
const {
  register,
  login,
  myProfile,
} = require("../controllers/auth.controller");
const { authanticate } = require("../middlewares/auth.middleware");

router.post("/register", register);
router.post("/login", login);
router.get("/my-profile", authanticate, myProfile);

module.exports = router;
