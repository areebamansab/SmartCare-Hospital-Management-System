import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";
import "./AdminPages.css";

function AdminDashboard() {
  const [statistics, setStatistics] = useState({
    totalDoctors: 0,
    totalPatients: 0,
    totalDepartments: 0,
    totalAppointments: 0,
    appointments: {
      pending: 0,
      accepted: 0,
      completed: 0,
      rejected: 0,
      cancelled: 0,
    },
  });

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Recovery Code states
  const [recoveryData, setRecoveryData] = useState({
    currentPassword: "",
    recoveryCode: "",
    confirmRecoveryCode: "",
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showRecoveryCode, setShowRecoveryCode] = useState(false);
  const [showConfirmCode, setShowConfirmCode] = useState(false);
  const [showRecoverySettings, setShowRecoverySettings] = useState(false);

  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const [recoveryMessage, setRecoveryMessage] = useState("");
  const [recoveryError, setRecoveryError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [statsResponse, appointmentsResponse] =
          await Promise.all([
            API.get("/dashboard/admin"),
            API.get("/appointments"),
          ]);

        setStatistics(statsResponse.data.statistics);
        setAppointments(appointmentsResponse.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load admin dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleRecoveryChange = (e) => {
    const { name, value } = e.target;

    setRecoveryData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setRecoveryMessage("");
    setRecoveryError("");
  };

  const handleRecoverySubmit = async (e) => {
    e.preventDefault();

    setRecoveryMessage("");
    setRecoveryError("");

    const code = recoveryData.recoveryCode.trim();
    const confirmCode = recoveryData.confirmRecoveryCode.trim();

    if (code.length < 10 || code.length > 128) {
      setRecoveryError(
        "Recovery Code must be between 10 and 128 characters."
      );
      return;
    }

    if (code !== confirmCode) {
      setRecoveryError("Recovery Codes do not match.");
      return;
    }

    try {
      setRecoveryLoading(true);

      const response = await API.put("/auth/recovery-code", {
        currentPassword: recoveryData.currentPassword,
        recoveryCode: code,
      });

      setRecoveryMessage(
        response.data.message || "Recovery Code saved successfully."
      );

      setRecoveryData({
        currentPassword: "",
        recoveryCode: "",
        confirmRecoveryCode: "",
      });
    } catch (err) {
      setRecoveryError(
        err.response?.data?.message ||
          "Unable to save Recovery Code."
      );
    } finally {
      setRecoveryLoading(false);
    }
  };

  const recentAppointments = [...appointments]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.appointmentDate) -
        new Date(a.createdAt || a.appointmentDate)
    )
    .slice(0, 5);

  if (loading) {
    return (
      <div className="admin-page">
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-page">
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-welcome">
        <div>
          <p className="admin-eyebrow">
            ADMINISTRATION PORTAL
          </p>

          <h1>Admin Dashboard</h1>

          <p>
            Welcome! Manage your hospital operations here.
          </p>
        </div>

        <span className="admin-welcome-icon">🏥</span>
      </div>

      {/* Main Statistics */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span>🩺</span>
          <h2>{statistics.totalDoctors}</h2>
          <p>Total Doctors</p>
        </div>

        <div className="admin-stat-card">
          <span>👥</span>
          <h2>{statistics.totalPatients}</h2>
          <p>Total Patients</p>
        </div>

        <div className="admin-stat-card">
          <span>🏢</span>
          <h2>{statistics.totalDepartments}</h2>
          <p>Departments</p>
        </div>

        <div className="admin-stat-card">
          <span>📅</span>
          <h2>{statistics.totalAppointments}</h2>
          <p>Total Appointments</p>
        </div>
      </div>

      {/* Appointment Statistics */}
      <div className="admin-summary-grid">
        <div className="admin-summary-card">
          <h3>Pending Appointments</h3>
          <h2>{statistics.appointments.pending}</h2>
        </div>

        <div className="admin-summary-card">
          <h3>Accepted Appointments</h3>
          <h2>{statistics.appointments.accepted}</h2>
        </div>

        <div className="admin-summary-card">
          <h3>Completed Appointments</h3>
          <h2>{statistics.appointments.completed}</h2>
        </div>
      </div>

      {/* Recent Appointments */}
      <div className="admin-section-heading">
        <div>
          <h2>Recent Appointments</h2>
          <p>Latest appointment records.</p>
        </div>

        <Link to="/admin/appointments">
          View All
        </Link>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Department</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {recentAppointments.length > 0 ? (
              recentAppointments.map((item) => (
                <tr key={item._id}>
                  <td>
                    {item.patient?.name || "Patient"}
                  </td>

                  <td>
                    {(() => {
                      const name =
                        item.doctor?.user?.name || "Doctor";

                      return name.startsWith("Dr.")
                        ? name
                        : `Dr. ${name}`;
                    })()}
                  </td>

                  <td>
                    {item.department?.name || "Department"}
                  </td>

                  <td>
                    {item.appointmentDate
                      ? new Date(
                          item.appointmentDate
                        ).toLocaleDateString("en-PK")
                      : "Not available"}
                  </td>

                  <td>
                    <span
                      className={`admin-status ${
                        item.status || "pending"
                      }`}
                    >
                      {item.status
                        ? item.status.charAt(0).toUpperCase() +
                          item.status.slice(1)
                        : "Pending"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5">
                  No appointment records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Quick Links */}
      <div className="admin-quick-links">
        <Link to="/admin/doctors">
          🩺 Manage Doctors
        </Link>

        <Link to="/admin/patients">
          👥 Manage Patients
        </Link>

        <Link to="/admin/departments">
          🏢 Manage Departments
        </Link>

        <Link to="/admin/appointments">
          📅 Manage Appointments
        </Link>

        <Link to="/admin/settings">
          ⚙️ Hospital Settings
        </Link>
      </div>

      {/* Recovery Code Button */}
      <div style={{ marginTop: "30px" }}>
        <button
          type="button"
          className="admin-primary-btn"
          onClick={() =>
            setShowRecoverySettings((previous) => !previous)
          }
          aria-expanded={showRecoverySettings}
        >
          {showRecoverySettings
            ? "Hide Recovery Code Settings"
            : "🔐 Recovery Code Settings"}
        </button>
      </div>

      {/* Recovery Code Form - Opens on Button Click */}
      {showRecoverySettings && (
        <div
          className="admin-form-card"
          style={{ marginTop: "20px" }}
        >
          <h2>🔐 Admin Recovery Code Settings</h2>

          <p>
            Set a private Recovery Code to reset your admin
            password if you forget it. Keep this code confidential.
          </p>

          <form onSubmit={handleRecoverySubmit}>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Current Password</label>

                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type={
                      showCurrentPassword ? "text" : "password"
                    }
                    name="currentPassword"
                    value={recoveryData.currentPassword}
                    onChange={handleRecoveryChange}
                    placeholder="Enter current password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowCurrentPassword(!showCurrentPassword)
                    }
                  >
                    {showCurrentPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="admin-field">
                <label>New Recovery Code</label>

                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type={
                      showRecoveryCode ? "text" : "password"
                    }
                    name="recoveryCode"
                    value={recoveryData.recoveryCode}
                    onChange={handleRecoveryChange}
                    placeholder="Enter new Recovery Code"
                    minLength="10"
                    maxLength="128"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowRecoveryCode(!showRecoveryCode)
                    }
                  >
                    {showRecoveryCode ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="admin-field">
                <label>Confirm Recovery Code</label>

                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type={
                      showConfirmCode ? "text" : "password"
                    }
                    name="confirmRecoveryCode"
                    value={recoveryData.confirmRecoveryCode}
                    onChange={handleRecoveryChange}
                    placeholder="Confirm Recovery Code"
                    minLength="10"
                    maxLength="128"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmCode(!showConfirmCode)
                    }
                  >
                    {showConfirmCode ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
            </div>

            <p>
              Recovery Code must be 10–128 characters.
              Do not share it with anyone.
            </p>

            {recoveryError && (
              <p className="admin-error-message">
                {recoveryError}
              </p>
            )}

            {recoveryMessage && (
              <p className="admin-success-message">
                {recoveryMessage}
              </p>
            )}

            <button
              type="submit"
              className="admin-primary-btn"
              disabled={recoveryLoading}
            >
              {recoveryLoading
                ? "Saving..."
                : "Save Recovery Code"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;