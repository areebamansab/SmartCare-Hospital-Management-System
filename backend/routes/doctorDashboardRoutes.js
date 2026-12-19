
const express = require("express");
const router = express.Router();

const {
  getDoctorDashboardStats,
} = require("../controllers/doctorDashboardController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Doctor dashboard statistics
router.get(
  "/",
  protect,
  authorizeRoles("doctor"),
  getDoctorDashboardStats
);

module.exports = router;
