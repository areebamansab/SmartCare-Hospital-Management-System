
import { useEffect, useState } from "react";
import API from "../../services/api";
import "./AdminPages.css";

const departmentIcons = [
  "🩺", "❤️", "🧠", "🦴", "👶", "👁️", "🦷",
  "🫀", "🫁", "🩻", "🧬", "🦠", "💊", "🩹",
  "🧑‍⚕️", "👨‍⚕️", "👩‍⚕️", "🏥", "🧪", "🔬",
  "🩸", "🧫", "🦻", "🦵", "🖐️", "🧴", "🧘",
  "👂", "👃", "🦿", "🦾", "🧑‍🦽", "🩼",
];

function ManageDepartments() {
  const [departments, setDepartments] = useState([]);

  const [form, setForm] = useState({
    name: "",
    description: "",
    icon: "🩺",
  });

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/departments");
      setDepartments(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load departments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setError("");
    setMessage("");
  };

  const handleIconSelect = (icon) => {
    setForm((prev) => ({
      ...prev,
      icon,
    }));

    setError("");
    setMessage("");
  };

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      icon: "🩺",
    });

    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Department name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const departmentData = {
        name: form.name.trim(),
        description: form.description.trim(),
        icon: form.icon.trim() || "🩺",
      };

      if (editingId) {
        const response = await API.put(
          `/departments/${editingId}`,
          departmentData
        );

        setMessage(response.data.message);
      } else {
        const response = await API.post(
          "/departments",
          departmentData
        );

        setMessage(response.data.message);
      }

      resetForm();
      await fetchDepartments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save department."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (department) => {
    setForm({
      name: department.name || "",
      description: department.description || "",
      icon: department.icon || "🩺",
    });

    setEditingId(department._id);
    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this department?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await API.delete(
        `/departments/${id}`
      );

      setMessage(response.data.message);
      await fetchDepartments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete department."
      );
    }
  };

  const filteredDepartments = departments.filter(
    (department) =>
      department.name
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="admin-page">
        <p>Loading departments...</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Manage Departments</h1>
          <p>Add and manage hospital departments.</p>
        </div>
      </div>

      {message && (
        <p className="admin-success-message">{message}</p>
      )}

      {error && <p>{error}</p>}

      <div className="admin-form-card">
        <h2>
          {editingId ? "Edit Department" : "Add New Department"}
        </h2>

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="admin-form-group">
            <label>Department Name</label>

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Cardiology"
              required
            />
          </div>

          <div className="admin-form-group">
            <label>Description</label>

            <input
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter department description"
            />
          </div>

          <div className="admin-form-group">
            <label>Department Icon / Emoji</label>

            <input
              type="text"
              name="icon"
              value={form.icon}
              onChange={handleChange}
              placeholder="Enter your own emoji or select below"
              maxLength={10}
            />

            <small>
              Enter your own emoji or choose a medical icon below.
            </small>

            <div className="department-icons">
              {departmentIcons.map((icon, index) => (
                <button
                  type="button"
                  key={`${icon}-${index}`}
                  className={
                    form.icon === icon ? "selected-icon" : ""
                  }
                  onClick={() => handleIconSelect(icon)}
                  title={`Select ${icon}`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div className="admin-form-actions">
            <button
              type="submit"
              className="admin-primary-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Department"
                  : "Add Department"}
            </button>

            {editingId && (
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="admin-table-card">
        <div className="admin-table-heading">
          <h2>All Departments ({departments.length})</h2>

          <input
            type="search"
            placeholder="Search department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-search-input"
          />
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Icon</th>
                <th>Name</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredDepartments.length > 0 ? (
                filteredDepartments.map((department) => (
                  <tr key={department._id}>
                    <td>{department.icon || "🩺"}</td>
                    <td>{department.name}</td>
                    <td>{department.description || "N/A"}</td>

                    <td>
                      <div className="admin-action-buttons">
                        <button
                          type="button"
                          className="admin-edit-btn"
                          onClick={() => handleEdit(department)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="admin-delete-btn"
                          onClick={() =>
                            handleDelete(department._id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="admin-empty">
                    No departments found.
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

export default ManageDepartments;
