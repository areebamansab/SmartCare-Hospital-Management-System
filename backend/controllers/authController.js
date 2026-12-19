
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Gmail validation
const isValidGmail = (email) => {
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(email);
};

// REGISTER PATIENT
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, recoveryCode } = req.body;

    if (!name || !email || !password || !recoveryCode) {
      return res.status(400).json({
        message: "Please provide name, email, password and Recovery Code.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidGmail(normalizedEmail)) {
      return res.status(400).json({
        message: "Only Gmail addresses ending with @gmail.com are allowed.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
    }

    const cleanRecoveryCode = recoveryCode.trim();

    if (cleanRecoveryCode.length < 10 || cleanRecoveryCode.length > 128) {
      return res.status(400).json({
        message: "Recovery Code must be between 10 and 128 characters.",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered. Please login.",
      });
    }

    const hashedRecoveryCode = await bcrypt.hash(cleanRecoveryCode, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone,
      recoveryCode: hashedRecoveryCode,
      role: "patient",
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: "Patient registered successfully.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed.",
    });
  }
};

// LOGIN USER
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidGmail(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid Gmail address.",
      });
    }

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account is inactive.",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed.",
    });
  }
};

// GET LOGGED-IN USER
const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      message: "User profile fetched successfully.",
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      message: "Unable to fetch user profile.",
    });
  }
};

// UPDATE PROFILE
const updateMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const { name, email, phone } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Name cannot be empty.",
        });
      }

      user.name = name.trim();
    }

    if (email !== undefined) {
      if (typeof email !== "string") {
        return res.status(400).json({
          message: "Please enter a valid email address.",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      if (!isValidGmail(normalizedEmail)) {
        return res.status(400).json({
          message: "Only Gmail addresses ending with @gmail.com are allowed.",
        });
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Email is already registered.",
        });
      }

      user.email = normalizedEmail;
    }

    if (phone !== undefined) {
      user.phone = typeof phone === "string" ? phone.trim() : phone;
    }

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      message: "Failed to update profile.",
    });
  }
};

// SET OR CHANGE RECOVERY CODE - ALL ROLES
const setRecoveryCode = async (req, res) => {
  try {
    const { currentPassword, recoveryCode } = req.body;

    if (!currentPassword || !recoveryCode) {
      return res.status(400).json({
        message: "Current password and Recovery Code are required.",
      });
    }

    if (typeof recoveryCode !== "string") {
      return res.status(400).json({
        message: "Please enter a valid Recovery Code.",
      });
    }

    const cleanRecoveryCode = recoveryCode.trim();

    if (cleanRecoveryCode.length < 10 || cleanRecoveryCode.length > 128) {
      return res.status(400).json({
        message: "Recovery Code must be between 10 and 128 characters.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account is inactive.",
      });
    }

    const passwordMatches = await user.comparePassword(currentPassword);

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Current password is incorrect.",
      });
    }

    user.recoveryCode = await bcrypt.hash(cleanRecoveryCode, 12);

    await user.save();

    return res.status(200).json({
      message: "Recovery Code saved successfully.",
    });
  } catch (error) {
    console.error("Set Recovery Code error:", error);

    return res.status(500).json({
      message: "Unable to save Recovery Code. Please try again.",
    });
  }
};

// FORGOT PASSWORD USING RECOVERY CODE - ALL ROLES
const forgotPassword = async (req, res) => {
  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    const recoveryCode =
      typeof req.body.recoveryCode === "string"
        ? req.body.recoveryCode.trim()
        : "";

    const password =
      typeof req.body.password === "string"
        ? req.body.password
        : "";

    if (!isValidGmail(email)) {
      return res.status(400).json({
        message: "Please enter a valid Gmail address.",
      });
    }

    if (!recoveryCode) {
      return res.status(400).json({
        message: "Please enter your Recovery Code.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters.",
      });
    }

    const user = await User.findOne({
      email,
    }).select("+recoveryCode");

    if (!user || !user.isActive || !user.recoveryCode) {
      return res.status(400).json({
        message: "Email or Recovery Code is incorrect.",
      });
    }

    const isRecoveryCodeValid = await bcrypt.compare(
      recoveryCode,
      user.recoveryCode
    );

    if (!isRecoveryCodeValid) {
      return res.status(400).json({
        message: "Email or Recovery Code is incorrect.",
      });
    }

    user.password = password;

    await user.save();

    return res.status(200).json({
      message: "Password changed successfully. You can now login.",
    });
  } catch (error) {
    console.error("Recovery password error:", error);

    return res.status(500).json({
      message: "Unable to reset password. Please try again.",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateMyProfile,
  setRecoveryCode,
  forgotPassword,
};
