
const express = require("express");
const router = express.Router();

const {
  createReview,
  getDoctorReviews,
} = require("../controllers/reviewController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Patient: Submit a review
router.post(
  "/",
  protect,
  authorizeRoles("patient"),
  createReview
);

// Public: Get reviews of a doctor
router.get(
  "/doctor/:doctorId",
  getDoctorReviews
);

module.exports = router;
