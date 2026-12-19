import React, { useEffect, useState } from "react";
import API from "../../services/api";
import "./AdminPages.css";

const emptyDoctor = {
  name: "",
  email: "",
  password: "",
  phone: "",
  department: "",
  specialization: "",
  qualification: "",
  experienceYears: "",
  consultationFee: "",
  bio: "",
};

function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState(emptyDoctor);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch doctors and departments
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [doctorsResponse, departmentsResponse] =
        await Promise.all([
          API.get("/doctors"),
          API.get("/departments"),
        ]);

      setDoctors(doctorsResponse.data || []);
      setDepartments(departmentsResponse.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load doctors."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  // Add or update doctor
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const doctorData = {
        name: formData.name,
        phone: formData.phone,
        department: formData.department,
        specialization: formData.specialization,
        qualification: formData.qualification,
        experienceYears: Number(formData.experienceYears || 0),
        consultationFee: Number(formData.consultationFee || 0),
        bio: formData.bio,
      };

      if (editingId) {
        await API.put(`/doctors/${editingId}`, doctorData);
        setMessage("Doctor updated successfully!");
      } else {
        await API.post("/doctors", {
          ...doctorData,
          email: formData.email,
          password: formData.password,
        });
        setMessage("Doctor added successfully!");
      }

      setFormData(emptyDoctor);
      setEditingId(null);

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save doctor details."
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit doctor
  const handleEdit = (doctor) => {
    setFormData({
      name: doctor.user?.name || "",
      email: doctor.user?.email || "",
      password: "",
      phone: doctor.user?.phone || "",
      department: doctor.department?._id || "",
      specialization: doctor.specialization || "",
      qualification: doctor.qualification || "",
      experienceYears: doctor.experienceYears ?? 0,
      consultationFee: doctor.consultationFee ?? 0,
      bio: doctor.bio || "",
    });

    setEditingId(doctor._id);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Activate or deactivate doctor
  const handleStatusChange = async (doctor) => {
    const currentStatus = doctor.user?.isActive;

    const newStatus = !currentStatus;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } this doctor?`
    );

    if (!confirmed) return;

    try {
      setMessage("");
      setError("");

      await API.patch(
        `/doctors/${doctor._id}/status`,
        { isActive: newStatus }
      );

      setMessage(
        newStatus
          ? "Doctor activated successfully!"
          : "Doctor deactivated successfully!"
      );

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update doctor status."
      );
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setFormData(emptyDoctor);
    setMessage("");
    setError("");
  };

  // Search doctors
  const filteredDoctors = doctors.filter((doctor) => {
    const searchText = [
      doctor.user?.name,
      doctor.specialization,
      doctor.department?.name,
    ]
      .join(" ")
      .toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  if (loading) {
    return (
      <div className="admin-page">
        <p>Loading doctors...</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <h1>Manage Doctors</h1>
        <p>
          Add, update, search and manage doctor accounts.
        </p>
      </div>

      {/* Doctor Form */}
      <form
        className="admin-form-card"
        onSubmit={handleSubmit}
      >
        <h2>
          {editingId ? "Edit Doctor" : "Add New Doctor"}
        </h2>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Doctor Name</label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter doctor name"
              required
            />
          </div>

          <div className="admin-field">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
              disabled={!!editingId}
              required
            />
          </div>

          {!editingId && (
            <div className="admin-field">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
              />
            </div>
          )}

          <div className="admin-field">
            <label>Phone</label>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
            />
          </div>

          <div className="admin-field">
            <label>Specialization</label>
            <input
              name="specialization"
              value={formData.specialization}
              onChange={handleChange}
              placeholder="e.g. Cardiologist"
              required
            />
          </div>

          <div className="admin-field">
            <label>Qualification</label>
            <input
              name="qualification"
              value={formData.qualification}
              onChange={handleChange}
              placeholder="e.g. MBBS, FCPS"
              required
            />
          </div>

          <div className="admin-field">
            <label>Department</label>
            <select
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
            >
              <option value="">Select Department</option>

              {departments.map((department) => (
                <option
                  key={department._id}
                  value={department._id}
                >
                  {department.name}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-field">
            <label>Experience (Years)</label>
            <input
              type="number"
              name="experienceYears"
              value={formData.experienceYears}
              onChange={handleChange}
              min="0"
              placeholder="e.g. 5"
            />
          </div>

          <div className="admin-field">
            <label>Consultation Fee</label>
            <input
              type="number"
              name="consultationFee"
              value={formData.consultationFee}
              onChange={handleChange}
              min="0"
              placeholder="Enter fee"
            />
          </div>

          <div className="admin-field">
            <label>Bio</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Enter doctor introduction"
              rows="3"
            />
          </div>
        </div>

        {message && (
          <p className="admin-success-message">
            {message}
          </p>
        )}

        {error && <p>{error}</p>}

        <div className="admin-form-actions">
          <button
            type="submit"
            className="admin-primary-btn"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Doctor"
                : "Add Doctor"}
          </button>

          {editingId && (
            <button
              type="button"
              className="admin-secondary-btn"
              onClick={cancelEdit}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {/* Doctor Records */}
      <div className="admin-list-heading">
        <h2>Doctor Records ({doctors.length})</h2>

        <input
          className="admin-search-input"
          placeholder="Search doctors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Specialization</th>
              <th>Department</th>
              <th>Experience</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredDoctors.length > 0 ? (
              filteredDoctors.map((doctor) => {
                const isActive =
                  doctor.user?.isActive ?? false;

                return (
                  <tr key={doctor._id}>
                    <td>
                      {doctor.user?.name || "Doctor"}
                    </td>

                    <td>{doctor.specialization}</td>

                    <td>
                      {doctor.department?.name || "Department"}
                    </td>

                    <td>
                      {doctor.experienceYears ?? 0} years
                    </td>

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
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-edit-btn"
                          onClick={() => handleEdit(doctor)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className={
                            isActive
                              ? "admin-delete-btn"
                              : "admin-edit-btn"
                          }
                          onClick={() =>
                            handleStatusChange(doctor)
                          }
                        >
                          {isActive ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="6">
                  No doctors found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManageDoctors;