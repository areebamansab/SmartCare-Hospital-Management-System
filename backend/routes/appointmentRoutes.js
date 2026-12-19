
const express = require("express");
const router = express.Router();

const {
  bookAppointment,
  getMyAppointments,
  getDoctorAppointments,
  getAllAppointments,
  updateAppointmentStatus,
  cancelAppointment,
} = require("../controllers/appointmentController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Patient routes
router.post(
  "/",
  protect,
  authorizeRoles("patient"),
  bookAppointment
);

router.get(
  "/my",
  protect,
  authorizeRoles("patient"),
  getMyAppointments
);

router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("patient"),
  cancelAppointment
);

// Doctor routes
router.get(
  "/doctor",
  protect,
  authorizeRoles("doctor"),
  getDoctorAppointments
);

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("doctor"),
  updateAppointmentStatus
);

// Admin route
router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getAllAppointments
);

module.exports = router;
