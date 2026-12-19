const express = require("express");
const router = express.Router();

const {
  addAvailability,
  getMyAvailability,
  getDoctorAvailability,
  getPublicChatbotData,
  updateAvailability,
  deleteAvailability,
} = require("../controllers/availabilityController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// PUBLIC: Homepage chatbot data
// No login required
router.get("/chatbot-data", getPublicChatbotData);

// Doctor: Add availability
router.post(
  "/",
  protect,
  authorizeRoles("doctor"),
  addAvailability
);

// Doctor: View own availability
router.get(
  "/my",
  protect,
  authorizeRoles("doctor"),
  getMyAvailability
);

// Patient: View a doctor's availability
router.get(
  "/doctor/:doctorId",
  protect,
  authorizeRoles("patient"),
  getDoctorAvailability
);

// Doctor: Update availability
router.put(
  "/:id",
  protect,
  authorizeRoles("doctor"),
  updateAvailability
);

// Doctor: Delete availability
router.delete(
  "/:id",
  protect,
  authorizeRoles("doctor"),
  deleteAvailability
);

module.exports = router;