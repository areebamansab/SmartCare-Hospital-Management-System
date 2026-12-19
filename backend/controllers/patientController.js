
const User = require("../models/User");

// Get all patients (Admin)
const getAllPatients = async (req, res) => {
  try {
    const patients = await User.find({ role: "patient" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Patients fetched successfully!",
      totalPatients: patients.length,
      patients,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch patients.",
    });
  }
};

// Get single patient (Admin)
const getPatientById = async (req, res) => {
  try {
    const patient = await User.findOne({
      _id: req.params.id,
      role: "patient",
    }).select("-password");

    if (!patient) {
      return res.status(404).json({
        message: "Patient not found.",
      });
    }

    res.status(200).json({
      message: "Patient fetched successfully!",
      patient,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch patient.",
    });
  }
};

// Update patient details (Admin)
const updatePatient = async (req, res) => {
  try {
    const { name, phone, email } = req.body;

    const patient = await User.findOne({
      _id: req.params.id,
      role: "patient",
    });

    if (!patient) {
      return res.status(404).json({
        message: "Patient not found.",
      });
    }

    if (email && email !== patient.email) {
      const emailExists = await User.findOne({ email });

      if (emailExists) {
        return res.status(409).json({
          message: "Email is already registered.",
        });
      }

      patient.email = email;
    }

    if (name !== undefined) patient.name = name;
    if (phone !== undefined) patient.phone = phone;

    await patient.save();

    res.status(200).json({
      message: "Patient updated successfully!",
      patient: {
        _id: patient._id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        role: patient.role,
        isActive: patient.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update patient.",
    });
  }
};

// Activate or deactivate patient account (Admin)
const updatePatientStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false.",
      });
    }

    const patient = await User.findOne({
      _id: req.params.id,
      role: "patient",
    });

    if (!patient) {
      return res.status(404).json({
        message: "Patient not found.",
      });
    }

    patient.isActive = isActive;
    await patient.save();

    res.status(200).json({
      message: isActive
        ? "Patient account activated successfully!"
        : "Patient account deactivated successfully!",
      patient: {
        _id: patient._id,
        name: patient.name,
        email: patient.email,
        isActive: patient.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update patient status.",
    });
  }
};

module.exports = {
  getAllPatients,
  getPatientById,
  updatePatient,
  updatePatientStatus,
};
