
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import "./DoctorPages.css";

function DoctorDashboard() {
  const { user } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/appointments/doctor");

        if (!isMounted) return;

        const appointmentData = Array.isArray(response.data)
          ? response.data
          : [];

        setAppointments(appointmentData);
      } catch (error) {
        if (!isMounted) return;

        setError(
          error.response?.data?.message ||
          "Failed to load dashboard data."
        );

        console.error("Dashboard loading failed:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Calculate dashboard statistics
  const stats = {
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
  };

  // Show latest appointment requests first
  const recentAppointments = [...appointments]
    .sort((a, b) => {
      const dateA = new Date(
        a.createdAt || a.appointmentDate || 0
      ).getTime();

      const dateB = new Date(
        b.createdAt || b.appointmentDate || 0
      ).getTime();

      return dateB - dateA;
    })
    .slice(0, 4);

  if (loading) {
    return (
      <div className="doctor-page">
        <p role="status">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="doctor-page">

      {/* Welcome Section */}
      <div className="doctor-welcome">
        <div>
          <p className="doctor-eyebrow">DOCTOR PORTAL</p>

          <h1>Welcome, {user?.name || "Doctor"}</h1>

          <p>Manage your appointments and availability.</p>
        </div>

        <Link
          to="/doctor/appointments"
          className="doctor-primary-link"
        >
          Manage Appointments
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <p className="doctor-error-message" role="alert">
          {error}
        </p>
      )}

      {/* Statistics */}
      <div className="doctor-stats-grid">

        <div className="doctor-stat-card">
          <span>📅</span>
          <h2>{stats.totalAppointments}</h2>
          <p>Total Appointments</p>
        </div>

        <div className="doctor-stat-card">
          <span>⏳</span>
          <h2>{stats.pendingAppointments}</h2>
          <p>Pending Requests</p>
        </div>

        <div className="doctor-stat-card">
          <span>✔️</span>
          <h2>{stats.acceptedAppointments}</h2>
          <p>Accepted</p>
        </div>

        <div className="doctor-stat-card">
          <span>🏥</span>
          <h2>{stats.completedAppointments}</h2>
          <p>Completed</p>
        </div>

      </div>

      {/* Recent Appointments Heading */}
      <div className="doctor-section-heading">
        <div>
          <h2>Recent Appointments</h2>
          <p>Latest appointment requests for your profile.</p>
        </div>

        <Link to="/doctor/appointments">
          View All
        </Link>
      </div>

      {/* Recent Appointments */}
      <div className="doctor-appointments-list">

        {recentAppointments.length > 0 ? (
          recentAppointments.map((appointment) => {
            const status = (
              appointment.status || "pending"
            ).toLowerCase();

            const formattedDate = appointment.appointmentDate
              ? new Date(
                  appointment.appointmentDate
                ).toLocaleDateString("en-PK", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "Not available";

            return (
              <div
                className="doctor-appointment-card"
                key={appointment._id}
              >
                <div>
                  <h3>
                    {appointment.patient?.name || "Patient"}
                  </h3>

                  <p>
                    {appointment.department?.name || "Department"}
                  </p>

                  <p>Date: {formattedDate}</p>

                  <p>
                    Time: {appointment.timeSlot || "Not available"}
                  </p>

                  <p>
                    Token: {appointment.tokenNumber ?? "N/A"}
                  </p>
                </div>

                <span
                  className={`doctor-status ${status}`}
                  role="status"
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
              </div>
            );
          })
        ) : (
          <p className="doctor-empty-message">
            No appointments are available for your profile yet.
          </p>
        )}

      </div>

      {/* Quick Links */}
      <div className="doctor-quick-links">
        <Link to="/doctor/appointments">
          📋 Manage Appointments
        </Link>

        <Link to="/doctor/availability">
          🕒 Set Availability
        </Link>

        <Link to="/doctor/profile">
          👤 My Profile
        </Link>
      </div>

    </div>
  );
}

export default DoctorDashboard;
