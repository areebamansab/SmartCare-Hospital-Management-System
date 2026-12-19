
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";

import AppointmentCard from "../../components/patient/AppointmentCard";
import { useAuth } from "../../hooks/useAuth";
import API from "../../services/api";

import "./PatientPages.css";

function PatientDashboard() {
  const { user } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/appointments/my");

      setAppointments(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Calculate appointment statistics
  const statistics = {
    totalAppointments: appointments.length,

    pendingAppointments: appointments.filter(
      (appointment) => appointment.status === "pending"
    ).length,

    acceptedAppointments: appointments.filter(
      (appointment) => appointment.status === "accepted"
    ).length,

    completedAppointments: appointments.filter(
      (appointment) => appointment.status === "completed"
    ).length,

    rejectedAppointments: appointments.filter(
      (appointment) => appointment.status === "rejected"
    ).length,

    cancelledAppointments: appointments.filter(
      (appointment) => appointment.status === "cancelled"
    ).length,
  };

  // Get today's date in YYYY-MM-DD format
  const today = new Date();

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // Filter and sort upcoming appointments
  const upcomingAppointments = appointments
    .filter((appointment) => {
      const appointmentDate = String(
        appointment.appointmentDate || ""
      ).slice(0, 10);

      return (
        (appointment.status === "pending" ||
          appointment.status === "accepted") &&
        appointmentDate >= todayString
      );
    })
    .sort((a, b) => {
      const dateA = `${a.appointmentDate} ${a.timeSlot || ""}`;
      const dateB = `${b.appointmentDate} ${b.timeSlot || ""}`;

      return dateA.localeCompare(dateB);
    });

  if (loading) {
    return (
      <div className="patient-page">
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="patient-page">
        <p role="alert">{error}</p>

        <button type="button" onClick={fetchDashboardData}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="patient-page">

      {/* Welcome Section */}
      <div className="patient-welcome">
        <div>
          <p className="patient-eyebrow">PATIENT PORTAL</p>

          <h1>
            Welcome, {user?.name || "Patient"}!
          </h1>

          <p>
            Manage your health and appointments in one place.
          </p>
        </div>

        <Link
          to="/patient/find-doctors"
          className="patient-primary-link"
        >
          Find a Doctor
        </Link>
      </div>

      {/* Statistics */}
      <div className="patient-stats">

        <div className="patient-stat-card">
          <span aria-hidden="true">📅</span>
          <h2>{statistics.totalAppointments}</h2>
          <p>Total Appointments</p>
        </div>

        <div className="patient-stat-card">
          <span aria-hidden="true">⏳</span>
          <h2>
            {statistics.pendingAppointments +
              statistics.acceptedAppointments}
          </h2>
          <p>Upcoming Appointments</p>
        </div>

        <div className="patient-stat-card">
          <span aria-hidden="true">✔️</span>
          <h2>{statistics.completedAppointments}</h2>
          <p>Completed Appointments</p>
        </div>

      </div>

      {/* Upcoming Appointments */}
      <div className="patient-section-heading">
        <div>
          <h2>Upcoming Appointments</h2>
          <p>Check your scheduled doctor visits.</p>
        </div>

        <Link to="/patient/appointments">
          View All
        </Link>
      </div>

      <div className="patient-appointments-list">

        {upcomingAppointments.length > 0 ? (
          upcomingAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointment={appointment}
            />
          ))
        ) : (
          <p>No upcoming appointments.</p>
        )}

      </div>

      {/* Quick Links */}
      <div className="patient-quick-links">
        <Link to="/patient/profile">👤 My Profile</Link>

        <Link to="/patient/find-doctors">
          🩺 Find Doctors
        </Link>

        <Link to="/patient/book-appointment">
          📅 Book Appointment
        </Link>

        <Link to="/patient/queue-token">
          🎫 Queue Token
        </Link>
      </div>

    </div>
  );
}

export default PatientDashboard;
