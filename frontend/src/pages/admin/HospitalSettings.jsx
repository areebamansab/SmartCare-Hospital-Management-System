
import { useEffect, useState } from "react";
import API from "../../services/api";
import "./AdminPages.css";

const initialSettings = {
  hospitalName: "",
  email: "",
  phone: "",
  emergencyNumber: "",
  openingHours: "",
  address: "",
};

function HospitalSettings() {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchSettings = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/hospital-settings");

        if (isMounted) {
          setSettings(
            response.data.settings || response.data || initialSettings
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to load hospital settings."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!settings.hospitalName.trim()) {
      setError("Hospital name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const updatedSettings = {
        hospitalName: settings.hospitalName.trim(),
        email: settings.email.trim(),
        phone: settings.phone.trim(),
        emergencyNumber: settings.emergencyNumber.trim(),
        openingHours: settings.openingHours.trim(),
        address: settings.address.trim(),
      };

      const response = await API.put(
        "/hospital-settings",
        updatedSettings
      );

      setSettings(
        response.data.settings || updatedSettings
      );

      setMessage(
        response.data.message ||
          "Hospital settings saved successfully!"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save hospital settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-page">
        <p>Loading hospital settings...</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Hospital Settings</h1>
          <p>Update your hospital's basic information.</p>
        </div>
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

      <div className="admin-form-card settings-card">
        <h2>Hospital Information</h2>

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="admin-form-grid">
            <div className="admin-form-group">
              <label htmlFor="hospitalName">
                Hospital Name
              </label>
              <input
                id="hospitalName"
                type="text"
                name="hospitalName"
                value={settings.hospitalName}
                onChange={handleChange}
                placeholder="Enter hospital name"
                required
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                value={settings.email}
                onChange={handleChange}
                placeholder="Enter email address"
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="text"
                name="phone"
                value={settings.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="emergencyNumber">
                Emergency Number
              </label>
              <input
                id="emergencyNumber"
                type="text"
                name="emergencyNumber"
                value={settings.emergencyNumber}
                onChange={handleChange}
                placeholder="Enter emergency number"
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="openingHours">
                Opening Hours
              </label>
              <input
                id="openingHours"
                type="text"
                name="openingHours"
                value={settings.openingHours}
                onChange={handleChange}
                placeholder="e.g. 9 AM - 5 PM"
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="address">
                Hospital Address
              </label>
              <input
                id="address"
                type="text"
                name="address"
                value={settings.address}
                onChange={handleChange}
                placeholder="Enter hospital address"
              />
            </div>
          </div>

          <button
            type="submit"
            className="admin-primary-btn"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default HospitalSettings;
