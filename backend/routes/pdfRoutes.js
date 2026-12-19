
const express = require("express");
const router = express.Router();

const {
  generateAppointmentPDF,
} = require("../controllers/pdfController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Patient: Download appointment PDF
router.get(
  "/appointment/:id",
  protect,
  authorizeRoles("patient"),
  generateAppointmentPDF
);

module.exports = router;

