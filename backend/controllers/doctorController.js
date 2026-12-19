
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Department = require("../models/Department");

// Get all doctors (Admin)
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate("user", "name email phone isActive")
      .populate("department", "name");

    res.status(200).json(doctors);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch doctors.",
    });
  }
};

// Get active doctors (Public / Patients)
const getAvailableDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ isAvailable: true })
      .populate({
        path: "user",
        select: "name email phone",
        match: { isActive: true },
      })
      .populate("department", "name");

    const activeDoctors = doctors.filter((doctor) => doctor.user);

    res.status(200).json(activeDoctors);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch available doctors.",
    });
  }
};

// Add new doctor (Admin)
const createDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      department,
      specialization,
      qualification,
      experienceYears,
      consultationFee,
      bio,
    } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      !department ||
      !specialization ||
      !qualification
    ) {
      return res.status(400).json({
        message: "Please provide all required doctor details.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered.",
      });
    }

    const departmentExists = await Department.findOne({
      _id: department,
      isActive: true,
    });

    if (!departmentExists) {
      return res.status(404).json({
        message: "Active department not found.",
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: "doctor",
    });

    try {
      const doctor = await Doctor.create({
        user: user._id,
        department,
        specialization,
        qualification,
        experienceYears: experienceYears || 0,
        consultationFee: consultationFee || 0,
        bio: bio || "",
      });

      const populatedDoctor = await Doctor.findById(doctor._id)
        .populate("user", "name email phone isActive")
        .populate("department", "name");

      res.status(201).json({
        message: "Doctor created successfully!",
        doctor: populatedDoctor,
      });
    } catch (doctorError) {
      await User.findByIdAndDelete(user._id);
      throw doctorError;
    }
  } catch (error) {
    res.status(500).json({
      message: "Failed to create doctor.",
    });
  }
};

// Update doctor details (Admin)
const updateDoctor = async (req, res) => {
  try {
    const {
      name,
      phone,
      department,
      specialization,
      qualification,
      experienceYears,
      consultationFee,
      bio,
    } = req.body;

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found.",
      });
    }

    if (department !== undefined) {
      const departmentExists = await Department.findOne({
        _id: department,
        isActive: true,
      });

      if (!departmentExists) {
        return res.status(404).json({
          message: "Active department not found.",
        });
      }

      doctor.department = department;
    }

    if (specialization !== undefined) doctor.specialization = specialization;
    if (qualification !== undefined) doctor.qualification = qualification;
    if (experienceYears !== undefined) doctor.experienceYears = experienceYears;
    if (consultationFee !== undefined) doctor.consultationFee = consultationFee;
    if (bio !== undefined) doctor.bio = bio;

    await doctor.save();

    const user = await User.findById(doctor.user);

    if (user) {
      if (name !== undefined) user.name = name;
      if (phone !== undefined) user.phone = phone;
      await user.save();
    }

    const updatedDoctor = await Doctor.findById(doctor._id)
      .populate("user", "name email phone isActive")
      .populate("department", "name");

    res.status(200).json({
      message: "Doctor updated successfully!",
      doctor: updatedDoctor,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update doctor.",
    });
  }
};

// Activate / Deactivate doctor account (Admin)
const updateDoctorStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false.",
      });
    }
   
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found.",
      });
    }

    const user = await User.findById(doctor.user);

    if (!user) {
      return res.status(404).json({
        message: "Doctor user account not found.",
      });
    }

    user.isActive = isActive;
    await user.save();

    res.status(200).json({
      message: isActive
        ? "Doctor account activated successfully!"
        : "Doctor account deactivated successfully!",
      isActive: user.isActive,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update doctor status.",
    });
  }
};

// Get logged-in doctor's own profile
const getMyDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({
      user: req.user._id,
    })
      .populate("user", "name email phone")
      .populate("department", "name");

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found.",
      });
    }

    res.status(200).json(doctor);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch doctor profile.",
    });
  }
};

// Update logged-in doctor's own profile
const updateMyDoctorProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      specialization,
      qualification,
      experienceYears,
      bio,
    } = req.body;

    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found.",
      });
    }

    const user = await User.findById(req.user._id);

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;

    if (specialization !== undefined)
      doctor.specialization = specialization;

    if (qualification !== undefined)
      doctor.qualification = qualification;

    if (experienceYears !== undefined)
      doctor.experienceYears = experienceYears;

    if (bio !== undefined)
      doctor.bio = bio;

    await user.save();
    await doctor.save();

    const updatedDoctor = await Doctor.findById(doctor._id)
      .populate("user", "name email phone")
      .populate("department", "name");

    res.status(200).json({
      message: "Your profile updated successfully!",
      doctor: updatedDoctor,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update your profile.",
    });
  }
};

const updateDoctorAvailability = async (req, res) => {
  try {
    const { isAvailable } = req.body;

    if (typeof isAvailable !== "boolean") {
      return res.status(400).json({
        message: "isAvailable must be true or false.",
      });
    }

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found.",
      });
    }

    doctor.isAvailable = isAvailable;
    await doctor.save();

    res.status(200).json({
      message: "Doctor availability updated successfully!",
      isAvailable: doctor.isAvailable,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update doctor availability.",
    });
  }
};


module.exports = {
  getAllDoctors,
  getAvailableDoctors,
  createDoctor,
  updateDoctor,
  updateDoctorStatus,
  getMyDoctorProfile,
  updateMyDoctorProfile,
  updateDoctorAvailability,
};
