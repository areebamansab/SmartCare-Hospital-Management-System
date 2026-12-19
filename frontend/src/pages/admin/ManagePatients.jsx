
import React, { useEffect, useState } from "react";
import API from "../../services/api";
import "./AdminPages.css";

function ManagePatients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/patients");

      setPatients(
        Array.isArray(response.data.patients)
          ? response.data.patients
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load patients."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const toggleStatus = async (patient) => {
    if (updatingId) return;

    const newStatus = !patient.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } this patient?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(patient._id);
      setError("");
      setMessage("");

      const response = await API.patch(
        `/patients/${patient._id}/status`,
        { isActive: newStatus }
      );

      setMessage(
        response.data.message ||
          "Patient status updated successfully."
      );

      await fetchPatients();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update patient status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const searchText = search.trim().toLowerCase();

  const filteredPatients = patients.filter((patient) =>
    `${patient.name || ""} ${patient.email || ""} ${
      patient.phone || ""
    }`
      .toLowerCase()
      .includes(searchText)
  );

  if (loading) {
    return (
      <div className="admin-page">
        <p>Loading patients...</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <h1>Manage Patients</h1>
        <p>View patient records and manage account status.</p>
      </div>

      {message && (
        <p className="admin-success-message" role="status">
          {message}
        </p>
      )}

      {error && (
        <p className="admin-error-message" role="alert">
          {error}
        </p>
      )}

      <div className="admin-list-heading">
        <h2>Patient Records ({patients.length})</h2>

        <input
          className="admin-search-input"
          type="text"
          placeholder="Search by name, email or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search patients"
        />
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Patient Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredPatients.length > 0 ? (
              filteredPatients.map((patient) => {
                const isActive = patient.isActive ?? false;

                return (
                  <tr key={patient._id}>
                    <td>{patient.name || "Patient"}</td>
                    <td>{patient.email}</td>
                    <td>{patient.phone || "N/A"}</td>

                    <td>
                      <span
                        className={`admin-status ${
                          isActive ? "active" : "inactive"
                        }`}
                      >
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className={
                          isActive
                            ? "admin-deactivate-btn"
                            : "admin-activate-btn"
                        }
                        onClick={() => toggleStatus(patient)}
                        disabled={Boolean(updatingId)}
                      >
                        {updatingId === patient._id
                          ? "Updating..."
                          : isActive
                            ? "Deactivate"
                            : "Activate"}
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="5">No patients found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManagePatients;
