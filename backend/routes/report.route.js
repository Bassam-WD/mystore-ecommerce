const express = require("express");
const router = express.Router();

const { getSalesReport } = require("../controllers/report.controller");
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/authorize.middleware");

router.get("/sales", authanticate, authorize("Admin"), getSalesReport);

module.exports = router;
