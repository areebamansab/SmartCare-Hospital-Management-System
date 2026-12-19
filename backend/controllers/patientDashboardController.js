
const Appointment = require("../models/Appointment");

// Patient dashboard statistics
const getPatientDashboardStats = async (req, res) => {
  try {
    const patientId = req.user._id;

    const [
      totalAppointments,
      pendingAppointments,
      acceptedAppointments,
      completedAppointments,
      rejectedAppointments,
      cancelledAppointments,
    ] = await Promise.all([
      Appointment.countDocuments({ patient: patientId }),
      Appointment.countDocuments({
        patient: patientId,
        status: "pending",
      }),
      Appointment.countDocuments({
        patient: patientId,
        status: "accepted",
      }),
      Appointment.countDocuments({
        patient: patientId,
        status: "completed",
      }),
      Appointment.countDocuments({
        patient: patientId,
        status: "rejected",
      }),
      Appointment.countDocuments({
        patient: patientId,
        status: "cancelled",
      }),
    ]);

    res.status(200).json({
      message: "Patient dashboard statistics fetched successfully!",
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
      message: "Failed to fetch patient dashboard statistics.",
    });
  }
};

module.exports = {
  getPatientDashboardStats,
};
