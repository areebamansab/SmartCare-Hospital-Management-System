
const Review = require("../models/Review");
const Appointment = require("../models/Appointment");

// Create review (Patient)
const createReview = async (req, res) => {
  try {
    const { appointment, rating, comment } = req.body;

    if (!appointment || rating === undefined) {
      return res.status(400).json({
        message: "Appointment and rating are required.",
      });
    }

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return res.status(400).json({
        message: "Rating must be a whole number between 1 and 5.",
      });
    }

    const selectedAppointment = await Appointment.findById(appointment);

    if (!selectedAppointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    if (
      selectedAppointment.patient.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You can only review your own appointment.",
      });
    }

    if (selectedAppointment.status !== "completed") {
      return res.status(400).json({
        message: "You can review only completed appointments.",
      });
    }

    const existingReview = await Review.findOne({ appointment });

    if (existingReview) {
      return res.status(409).json({
        message: "You have already reviewed this appointment.",
      });
    }

    const review = await Review.create({
      patient: req.user._id,
      doctor: selectedAppointment.doctor,
      appointment: selectedAppointment._id,
      rating: Number(rating),
      comment: comment || "",
    });

    const populatedReview = await Review.findById(review._id)
      .populate("patient", "name")
      .populate("doctor", "specialization");

    res.status(201).json({
      message: "Review submitted successfully!",
      review: populatedReview,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already reviewed this appointment.",
      });
    }

    res.status(500).json({
      message: "Failed to submit review.",
    });
  }
};

// Get reviews of a doctor (Public)
const getDoctorReviews = async (req, res) => {
  try {
    const { doctorId } = req.params;

    const reviews = await Review.find({ doctor: doctorId })
      .populate("patient", "name")
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews === 0
        ? 0
        : reviews.reduce((sum, review) => sum + review.rating, 0) /
          totalReviews;

    res.status(200).json({
      message: "Doctor reviews fetched successfully!",
      totalReviews,
      averageRating: Number(averageRating.toFixed(1)),
      reviews,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch doctor reviews.",
    });
  }
};

module.exports = {
  createReview,
  getDoctorReviews,
};
