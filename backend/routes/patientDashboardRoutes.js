
const express = require("express");
const router = express.Router();

const {
  getPatientDashboardStats,
} = require("../controllers/patientDashboardController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Patient dashboard statistics
router.get(
  "/",
  protect,
  authorizeRoles("patient"),
  getPatientDashboardStats
);

module.exports = router;
