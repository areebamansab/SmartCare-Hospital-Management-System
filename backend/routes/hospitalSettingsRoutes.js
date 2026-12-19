const express = require("express");
const router = express.Router();

const {
  getHospitalSettings,
  updateHospitalSettings,
} = require("../controllers/hospitalSettingsController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Admin: Get hospital settings
router.get("/", protect, authorizeRoles("admin"), getHospitalSettings);

// Admin: Update hospital settings
router.put("/", protect, authorizeRoles("admin"), updateHospitalSettings);

module.exports = router;