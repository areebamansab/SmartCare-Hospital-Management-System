
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

// Get doctor's daily queue
const getDoctorQueue = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        message: "Please provide a date.",
      });
    }

    const selectedDate = new Date(`${date}T00:00:00`);

    if (
      isNaN(selectedDate.getTime()) ||
      selectedDate.toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({
        message: "Invalid date. Use YYYY-MM-DD format.",
      });
    }

    const startOfDay = new Date(selectedDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found.",
      });
    }

    const appointments = await Appointment.find({
      doctor: doctor._id,
      appointmentDate: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: {
        $in: ["accepted", "completed"],
      },
    })
      .populate("patient", "name email phone")
      .populate("department", "name")
      .sort({ tokenNumber: 1 });

    return res.status(200).json({
      message: "Doctor queue fetched successfully!",
      date,
      totalAppointments: appointments.length,
      appointments,
    });

  } catch (error) {
    console.error("Get Doctor Queue Error:", error);

    return res.status(500).json({
      message: "Failed to fetch doctor queue.",
    });
  }
};

// Get patient's latest accepted queue token
const getMyQueue = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      patient: req.user._id,
      status: "accepted",
      tokenNumber: { $ne: null },
    })
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "name",
        },
      })
      .populate("department", "name")
      .sort({
        appointmentDate: 1,
        tokenNumber: 1,
      });

    if (!appointment) {
      return res.status(200).json({
        message: "No active queue token found.",
        appointment: null,
      });
    }

    return res.status(200).json({
      message: "Your queue token fetched successfully!",
      appointment,
    });

  } catch (error) {
    console.error("Get My Queue Error:", error);

    return res.status(500).json({
      message: "Failed to fetch your queue token.",
    });
  }
};

module.exports = {
  getDoctorQueue,
  getMyQueue,
};
