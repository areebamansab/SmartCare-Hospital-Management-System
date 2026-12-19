
const express = require("express");
const router = express.Router();

const {
  getDoctorQueue,
  getMyQueue,
} = require("../controllers/queueController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Doctor: Get daily queue
router.get(
  "/doctor",
  protect,
  authorizeRoles("doctor"),
  getDoctorQueue
);

// Patient: Get own queue
router.get(
  "/my",
  protect,
  authorizeRoles("patient"),
  getMyQueue
);

module.exports = router;
