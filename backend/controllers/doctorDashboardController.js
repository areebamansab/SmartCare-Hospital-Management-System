
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

// Doctor dashboard statistics
const getDoctorDashboardStats = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found.",
      });
    }

    const [
      totalAppointments,
      pendingAppointments,
      acceptedAppointments,
      completedAppointments,
      rejectedAppointments,
      cancelledAppointments,
    ] = await Promise.all([
      Appointment.countDocuments({ doctor: doctor._id }),
      Appointment.countDocuments({
        doctor: doctor._id,
        status: "pending",
      }),
      Appointment.countDocuments({
        doctor: doctor._id,
        status: "accepted",
      }),
      Appointment.countDocuments({
        doctor: doctor._id,
        status: "completed",
      }),
      Appointment.countDocuments({
        doctor: doctor._id,
        status: "rejected",
      }),
      Appointment.countDocuments({
        doctor: doctor._id,
        status: "cancelled",
      }),
    ]);

    res.status(200).json({
      message: "Doctor dashboard statistics fetched successfully!",
      statistics: {
        totalAppointments,
        pendingAppointments,
        acceptedAppointments,
        completedAppointments,
        rejectedAppointments,
        cancelledAppointments,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch doctor dashboard statistics.",
    });
  }
};

module.exports = {
  getDoctorDashboardStats,
};
