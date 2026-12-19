
const express = require("express");
const router = express.Router();

const {
  getAdminDashboardStats,
} = require("../controllers/dashboardController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Admin dashboard statistics
router.get(
  "/admin",
  protect,
  authorizeRoles("admin"),
  getAdminDashboardStats
);

module.exports = router;
