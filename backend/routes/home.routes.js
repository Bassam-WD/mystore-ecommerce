const express = require("express");
const router = express.Router();

const { getHomePageData } = require("../controllers/home.controller");

router.get("/", getHomePageData);

module.exports = router;
