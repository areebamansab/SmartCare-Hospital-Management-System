
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Department = require("../models/Department");
const Appointment = require("../models/Appointment");

// Admin dashboard statistics
const getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      activeDoctors,
      totalDepartments,
      totalAppointments,
      pendingAppointments,
      acceptedAppointments,
      completedAppointments,
      rejectedAppointments,
      cancelledAppointments,
    ] = await Promise.all([
      User.countDocuments({ role: "patient" }),
      User.countDocuments({ role: "doctor" }),
      Doctor.countDocuments({ isAvailable: true }),
      Department.countDocuments({ isActive: true }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: "pending" }),
      Appointment.countDocuments({ status: "accepted" }),
      Appointment.countDocuments({ status: "completed" }),
      Appointment.countDocuments({ status: "rejected" }),
      Appointment.countDocuments({ status: "cancelled" }),
    ]);

    res.status(200).json({
      message: "Dashboard statistics fetched successfully!",
      statistics: {
        totalPatients,
        totalDoctors,
        activeDoctors,
        totalDepartments,
        totalAppointments,
        appointments: {
          pending: pendingAppointments,
          accepted: acceptedAppointments,
          completed: completedAppointments,
          rejected: rejectedAppointments,
          cancelled: cancelledAppointments,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch dashboard statistics.",
    });
  }
};

module.exports = {
  getAdminDashboardStats,
};
