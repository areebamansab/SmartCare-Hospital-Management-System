
import { useEffect, useState } from "react";
import API from "../../services/api";
import "./AdminPages.css";

function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all appointments from backend
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/appointments");

      setAppointments(response.data || []);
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

  // Format appointment date
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString();
  };

  // Search and filter appointments
  const filteredAppointments = appointments.filter(
    (appointment) => {
      const patientName = appointment.patient?.name || "Patient";
      const doctorName = appointment.doctor?.user?.name || "";
      const departmentName = appointment.department?.name || "";

      const searchText = `
        ${patientName}
        ${doctorName}
        ${departmentName}
      `.toLowerCase();

      const matchesSearch = searchText.includes(
        search.toLowerCase()
      );

      const matchesStatus =
        statusFilter === "all" ||
        appointment.status === statusFilter;

      return matchesSearch && matchesStatus;
    }
  );

  if (loading) {
    return (
      <div className="admin-page">
        <p>Loading appointments...</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Manage Appointments</h1>
          <p>View and monitor all patient appointments.</p>
        </div>
      </div>

      {error && <p>{error}</p>}

      <div className="admin-table-card">
        <div className="admin-table-heading">
          <h2>All Appointments ({appointments.length})</h2>

          <div className="admin-filter-group">
            <input
              type="search"
              placeholder="Search patient or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="admin-search-input"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="admin-search-input"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Date</th>
                <th>Time</th>
                <th>Token</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((appointment) => (
                  <tr key={appointment._id}>
                    <td>
                      {appointment.patient?.name || "Patient"}
                    </td>

                    <td>
                      {appointment.doctor?.user?.name ||
                        "Not available"}
                    </td>

                    <td>
                      {appointment.department?.name ||
                        "Not available"}
                    </td>

                    <td>
                      {formatDate(appointment.appointmentDate)}
                    </td>

                    <td>{appointment.timeSlot || "—"}</td>

                    <td>{appointment.tokenNumber || "—"}</td>

                    <td>
                      <span
                        className={`admin-status ${
                          appointment.status || "pending"
                        }`}
                      >
                        {appointment.status || "pending"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="admin-empty">
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ManageAppointments;
