
const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  registerUser,
  loginUser,
  getMe,
  updateMyProfile,
  setRecoveryCode,
  forgotPassword,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Limit password recovery attempts
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many recovery attempts. Please try again after 15 minutes.",
  },
});

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Forgot password using Recovery Code
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);

// Get logged-in user's profile
router.get("/me", protect, getMe);

// Update logged-in user's profile
router.put("/me", protect, updateMyProfile);

// Set or change Recovery Code
router.put("/recovery-code", protect, setRecoveryCode);

module.exports = router;
