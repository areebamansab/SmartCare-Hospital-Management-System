
const express = require("express");
const router = express.Router();

const {
  getAllDoctors,
  getAvailableDoctors,
  getMyDoctorProfile,
  createDoctor,
  updateDoctor,
  updateDoctorStatus,
  updateDoctorAvailability,
  updateMyDoctorProfile,
} = require("../controllers/doctorController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Public
router.get("/available", getAvailableDoctors);

// Doctor: Own Profile
router.get(
  "/my-profile",
  protect,
  authorizeRoles("doctor"),
  getMyDoctorProfile
);

router.put(
  "/my-profile",
  protect,
  authorizeRoles("doctor"),
  updateMyDoctorProfile
);

// Admin
router.get("/", protect, authorizeRoles("admin"), getAllDoctors);

router.post("/", protect, authorizeRoles("admin"), createDoctor);

router.put("/:id", protect, authorizeRoles("admin"), updateDoctor);

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin"),
  updateDoctorStatus
);

router.patch(
  "/:id/availability",
  protect,
  authorizeRoles("admin"),
  updateDoctorAvailability
);

module.exports = router;
