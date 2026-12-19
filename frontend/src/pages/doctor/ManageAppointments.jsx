
import { useEffect, useState } from "react";
import API from "../../services/api";
import "./DoctorPages.css";

function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch doctor's appointments
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/appointments/doctor");

      setAppointments(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Filter appointments
  const filteredAppointments = appointments.filter(
    (appointment) =>
      filter === "All" ||
      appointment.status === filter
  );

  // Update appointment status
  const updateStatus = async (appointmentId, newStatus) => {
    try {
      setUpdatingId(appointmentId);
      setError("");

      await API.patch(
        `/appointments/${appointmentId}/status`,
        { status: newStatus }
      );

      await fetchAppointments();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update appointment status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="doctor-page">
        <p role="status">Loading appointments...</p>
      </div>
    );
  }

  return (
    <div className="doctor-page">

      {/* Page Heading */}
      <div className="doctor-page-heading">
        <h1>Manage Appointments</h1>
        <p>Review and manage patient appointment requests.</p>
      </div>

      {/* Error Message */}
      {error && (
        <p className="doctor-error-message" role="alert">
          {error}
        </p>
      )}

      {/* Appointment Filter */}
      <div className="doctor-filter-panel">
        <label htmlFor="appointment-filter">
          Filter by status:
        </label>

        <select
          id="appointment-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Appointments</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Appointments List */}
      <div className="doctor-appointments-list">

        {filteredAppointments.length > 0 ? (

          filteredAppointments.map((appointment) => {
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

            const isUpdating =
              updatingId === appointment._id;

            return (
              <div
                className="doctor-appointment-card"
                key={appointment._id}
              >

                <div className="doctor-appointment-info">

                  <h3>
                    {appointment.patient?.name || "Patient"}
                  </h3>

                  <p>
                    Department:{" "}
                    {appointment.department?.name || "N/A"}
                  </p>

                  <p>Date: {formattedDate}</p>

                  <p>
                    Time: {appointment.timeSlot || "N/A"}
                  </p>

                  <p>
                    Token: {appointment.tokenNumber ?? "N/A"}
                  </p>

                  {appointment.reason && (
                    <p>Reason: {appointment.reason}</p>
                  )}

                </div>

                {/* Status and Actions */}
                <div className="doctor-appointment-actions">

                  <span
                    className={`doctor-status ${status}`}
                    role="status"
                  >
                    {status.charAt(0).toUpperCase() +
                      status.slice(1)}
                  </span>

                  {/* Pending Appointment Actions */}
                  {status === "pending" && (
                    <div className="doctor-action-buttons">

                      <button
                        type="button"
                        className="doctor-confirm-btn"
                        disabled={isUpdating}
                        onClick={() =>
                          updateStatus(
                            appointment._id,
                            "accepted"
                          )
                        }
                      >
                        {isUpdating ? "Updating..." : "Accept"}
                      </button>

                      <button
                        type="button"
                        className="doctor-reject-btn"
                        disabled={isUpdating}
                        onClick={() =>
                          updateStatus(
                            appointment._id,
                            "rejected"
                          )
                        }
                      >
                        Reject
                      </button>

                    </div>
                  )}

                  {/* Accepted Appointment Action */}
                  {status === "accepted" && (
                    <button
                      type="button"
                      className="doctor-complete-btn"
                      disabled={isUpdating}
                      onClick={() =>
                        updateStatus(
                          appointment._id,
                          "completed"
                        )
                      }
                    >
                      {isUpdating
                        ? "Updating..."
                        : "Mark Completed"}
                    </button>
                  )}

                </div>

              </div>
            );
          })

        ) : (

          <p className="doctor-empty-message">
            No appointments found for this filter.
          </p>

        )}

      </div>
    </div>
  );
}

export default ManageAppointments;
