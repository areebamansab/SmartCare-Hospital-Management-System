const Availability = require("../models/Availability");
const Doctor = require("../models/Doctor");
const Department = require("../models/Department");

// Add availability schedule
const addAvailability = async (req, res) => {
  try {
    const {
      dayOfWeek,
      startTime,
      endTime,
      slotDuration,
    } = req.body;

    if (!dayOfWeek || !startTime || !endTime) {
      return res.status(400).json({
        message: "Day, start time and end time are required.",
      });
    }

    const doctor = await Doctor.findOne({ user: req.user._id });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found.",
      });
    }

    const existingSchedule = await Availability.findOne({
      doctor: doctor._id,
      dayOfWeek,
    });

    if (existingSchedule) {
      return res.status(409).json({
        message: "Schedule already exists for this day.",
      });
    }

    const availability = await Availability.create({
      doctor: doctor._id,
      dayOfWeek,
      startTime,
      endTime,
      slotDuration: slotDuration || 30,
    });

    res.status(201).json({
      message: "Availability schedule added successfully!",
      availability,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add availability schedule.",
      error: error.message,
    });
  }
};

// Get doctor's own availability
const getMyAvailability = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found.",
      });
    }

    const schedules = await Availability.find({
      doctor: doctor._id,
    });

    res.status(200).json({
      count: schedules.length,
      schedules,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to get availability schedules.",
    });
  }
};

// Get a doctor's active availability (patient route)
const getDoctorAvailability = async (req, res) => {
  try {
    const schedules = await Availability.find({
      doctor: req.params.doctorId,
      isActive: true,
    }).populate("doctor");

    res.status(200).json({
      count: schedules.length,
      schedules,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to get doctor availability.",
    });
  }
};

// PUBLIC: Get database information for homepage chatbot
const getPublicChatbotData = async (req, res) => {
  try {
    // Get active departments
    const departments = await Department.find({
      isActive: true,
    })
      .select("name description icon")
      .sort({ name: 1 })
      .lean();

    // Get active doctors and their public profile information
    const doctors = await Doctor.find({
      isAvailable: true,
    })
      .populate({
        path: "user",
        select: "name isActive",
      })
      .populate({
        path: "department",
        select: "name icon isActive",
      })
      .lean();

    // Do not show doctors whose user or department is inactive
    const activeDoctors = doctors.filter((doctor) => {
      return (
        doctor.user &&
        doctor.user.isActive !== false &&
        doctor.department &&
        doctor.department.isActive !== false
      );
    });

    const doctorIds = activeDoctors.map((doctor) => doctor._id);

    // Fetch active availability schedules for these doctors
    const schedules = await Availability.find({
      doctor: { $in: doctorIds },
      isActive: true,
    })
      .select("doctor dayOfWeek startTime endTime slotDuration")
      .sort({ dayOfWeek: 1, startTime: 1 })
      .lean();

    // Attach schedules to each doctor
    const doctorsWithSchedules = activeDoctors.map((doctor) => {
      const doctorSchedules = schedules
        .filter(
          (schedule) =>
            schedule.doctor.toString() === doctor._id.toString()
        )
        .map((schedule) => ({
          dayOfWeek: schedule.dayOfWeek,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          slotDuration: schedule.slotDuration,
        }));

      return {
        _id: doctor._id,
        name: doctor.user.name,
        specialization: doctor.specialization,
        qualification: doctor.qualification,
        experienceYears: doctor.experienceYears,
        department: {
          _id: doctor.department._id,
          name: doctor.department.name,
          icon: doctor.department.icon,
        },
        schedules: doctorSchedules,
      };
    });

    // Calculate doctor count for every active department
    const departmentsWithCounts = departments.map((department) => {
      const departmentDoctors = doctorsWithSchedules.filter(
        (doctor) =>
          doctor.department._id.toString() ===
          department._id.toString()
      );

      return {
        _id: department._id,
        name: department.name,
        description: department.description,
        icon: department.icon,
        doctorCount: departmentDoctors.length,
      };
    });

    res.status(200).json({
      success: true,
      totalDoctors: doctorsWithSchedules.length,
      totalDepartments: departmentsWithCounts.length,
      departments: departmentsWithCounts,
      doctors: doctorsWithSchedules,
    });
  } catch (error) {
    console.error("Public chatbot data error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load chatbot information.",
    });
  }
};

// Update availability
const updateAvailability = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found.",
      });
    }

    const availability = await Availability.findOne({
      _id: req.params.id,
      doctor: doctor._id,
    });

    if (!availability) {
      return res.status(404).json({
        message: "Availability schedule not found.",
      });
    }

    const allowedFields = [
      "dayOfWeek",
      "startTime",
      "endTime",
      "slotDuration",
      "isActive",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        availability[field] = req.body[field];
      }
    });

    await availability.save();

    res.status(200).json({
      message: "Availability updated successfully!",
      availability,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update availability.",
      error: error.message,
    });
  }
};

// Delete availability
const deleteAvailability = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found.",
      });
    }

    const availability = await Availability.findOneAndDelete({
      _id: req.params.id,
      doctor: doctor._id,
    });

    if (!availability) {
      return res.status(404).json({
        message: "Availability schedule not found.",
      });
    }

    res.status(200).json({
      message: "Availability deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete availability.",
    });
  }
};

module.exports = {
  addAvailability,
  getMyAvailability,
  getDoctorAvailability,
  getPublicChatbotData,
  updateAvailability,
  deleteAvailability,
};