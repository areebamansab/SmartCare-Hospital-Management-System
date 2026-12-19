
const express = require("express");
const router = express.Router();

const {
  getAllPatients,
  getPatientById,
  updatePatient,
  updatePatientStatus,
} = require("../controllers/patientController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Get all patients (Admin only)
router.get("/", protect, authorizeRoles("admin"), getAllPatients);

// Get single patient (Admin only)
router.get("/:id", protect, authorizeRoles("admin"), getPatientById);

// Update patient details (Admin only)
router.put("/:id", protect, authorizeRoles("admin"), updatePatient);

// Activate or deactivate patient (Admin only)
router.patch("/:id/status", protect, authorizeRoles("admin"), updatePatientStatus);

module.exports = router;
