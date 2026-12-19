
import { useState, useEffect } from "react";
import API from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import "./PatientPages.css";

function PatientProfile() {
  const { updateUser } = useAuth();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [recoveryData, setRecoveryData] = useState({
    currentPassword: "",
    recoveryCode: "",
    confirmRecoveryCode: "",
  });

  const [savingRecovery, setSavingRecovery] = useState(false);
  const [recoveryMessage, setRecoveryMessage] = useState("");
  const [recoveryError, setRecoveryError] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showRecoveryCode, setShowRecoveryCode] = useState(false);
  const [showConfirmCode, setShowConfirmCode] = useState(false);

  // Fetch Profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/auth/me");
        const userData = response.data.user;

        setProfile({
          name: userData.name || "",
          email: userData.email || "",
          phone: userData.phone || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle Profile Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  // Update Profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const name = profile.name.trim();
    const email = profile.email.trim();
    const phone = profile.phone.trim();

    if (!name || !email) {
      setError("Name and email are required.");
      return;
    }

    try {
      setSaving(true);

      const response = await API.put("/auth/me", {
        name,
        email,
        phone,
      });

      const updatedUser = response.data.user;

      setProfile({
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
      });

      updateUser(updatedUser);

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // Handle Recovery Code Changes
  const handleRecoveryChange = (e) => {
    const { name, value } = e.target;

    setRecoveryData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setRecoveryMessage("");
    setRecoveryError("");
  };

  // Save Recovery Code
  const handleRecoverySubmit = async (e) => {
    e.preventDefault();

    setRecoveryMessage("");
    setRecoveryError("");

    const {
      currentPassword,
      recoveryCode,
      confirmRecoveryCode,
    } = recoveryData;

    if (
      !currentPassword ||
      !recoveryCode ||
      !confirmRecoveryCode
    ) {
      setRecoveryError(
        "Please fill in all Recovery Code fields."
      );
      return;
    }

    if (recoveryCode.trim().length < 10) {
      setRecoveryError(
        "Recovery Code must contain at least 10 characters."
      );
      return;
    }

    if (recoveryCode.trim().length > 128) {
      setRecoveryError(
        "Recovery Code cannot exceed 128 characters."
      );
      return;
    }

    if (
      recoveryCode.trim() !==
      confirmRecoveryCode.trim()
    ) {
      setRecoveryError(
        "Recovery Codes do not match."
      );
      return;
    }

    try {
      setSavingRecovery(true);

      const response = await API.put(
        "/auth/recovery-code",
        {
          currentPassword,
          recoveryCode: recoveryCode.trim(),
        }
      );

      setRecoveryMessage(
        response.data.message ||
        "Recovery Code saved successfully!"
      );

      setRecoveryData({
        currentPassword: "",
        recoveryCode: "",
        confirmRecoveryCode: "",
      });

      setShowCurrentPassword(false);
      setShowRecoveryCode(false);
      setShowConfirmCode(false);

    } catch (err) {
      setRecoveryError(
        err.response?.data?.message ||
        "Unable to save Recovery Code."
      );
    } finally {
      setSavingRecovery(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="patient-page" role="status">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="patient-page">

      {/* PAGE HEADING */}
      <div className="patient-page-heading">
        <h1>My Profile</h1>
        <p>
          View and update your personal information.
        </p>
      </div>

      {/* PERSONAL INFORMATION */}
      <form
        className="patient-form-card"
        onSubmit={handleSubmit}
      >
        <div
          className="patient-profile-avatar"
          aria-hidden="true"
        >
          {profile.name.charAt(0).toUpperCase()}
        </div>

        <h2>Personal Information</h2>

        <div className="patient-form-grid">

          <div className="patient-field">
            <label htmlFor="profileName">
              Full Name
            </label>

            <input
              id="profileName"
              type="text"
              name="name"
              value={profile.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <div className="patient-field">
            <label htmlFor="profileEmail">
              Email Address
            </label>

            <input
              id="profileEmail"
              type="email"
              name="email"
              value={profile.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="patient-field">
            <label htmlFor="profilePhone">
              Phone Number
            </label>

            <input
              id="profilePhone"
              type="tel"
              name="phone"
              value={profile.phone}
              onChange={handleChange}
              autoComplete="tel"
            />
          </div>

        </div>

        {message && (
          <p
            className="patient-success-message"
            role="status"
          >
            {message}
          </p>
        )}

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="patient-primary-btn"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {/* RECOVERY CODE SETTINGS */}
      <form
        className="patient-form-card"
        onSubmit={handleRecoverySubmit}
        style={{ marginTop: "25px" }}
      >
        <h2>Recovery Code Settings</h2>

        <p>
          Set a private Recovery Code to reset your password
          if you ever forget it.
        </p>

        <p>
          Keep your Recovery Code secret. Do not use personal
          information or share it with anyone.
        </p>

        <div className="patient-form-grid">

          {/* CURRENT PASSWORD */}
          <div className="patient-field">
            <label htmlFor="currentPassword">
              Current Password
            </label>

            <div className="password-field-wrapper">
              <input
                id="currentPassword"
                type={
                  showCurrentPassword
                    ? "text"
                    : "password"
                }
                name="currentPassword"
                value={recoveryData.currentPassword}
                onChange={handleRecoveryChange}
                autoComplete="current-password"
                placeholder="Enter current password"
                required
              />

              <button
                type="button"
                className="password-toggle-btn"
                onClick={() =>
                  setShowCurrentPassword(
                    !showCurrentPassword
                  )
                }
              >
                {showCurrentPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* NEW RECOVERY CODE */}
          <div className="patient-field">
            <label htmlFor="recoveryCode">
              New Recovery Code
            </label>

            <div className="password-field-wrapper">
              <input
                id="recoveryCode"
                type={
                  showRecoveryCode
                    ? "text"
                    : "password"
                }
                name="recoveryCode"
                value={recoveryData.recoveryCode}
                onChange={handleRecoveryChange}
                placeholder="Enter new Recovery Code"
                autoComplete="new-password"
                minLength={10}
                maxLength={128}
                required
              />

              <button
                type="button"
                className="password-toggle-btn"
                onClick={() =>
                  setShowRecoveryCode(
                    !showRecoveryCode
                  )
                }
              >
                {showRecoveryCode ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* CONFIRM RECOVERY CODE */}
          <div className="patient-field">
            <label htmlFor="confirmRecoveryCode">
              Confirm Recovery Code
            </label>

            <div className="password-field-wrapper">
              <input
                id="confirmRecoveryCode"
                type={
                  showConfirmCode
                    ? "text"
                    : "password"
                }
                name="confirmRecoveryCode"
                value={recoveryData.confirmRecoveryCode}
                onChange={handleRecoveryChange}
                placeholder="Confirm Recovery Code"
                autoComplete="new-password"
                minLength={10}
                maxLength={128}
                required
              />

              <button
                type="button"
                className="password-toggle-btn"
                onClick={() =>
                  setShowConfirmCode(
                    !showConfirmCode
                  )
                }
              >
                {showConfirmCode ? "Hide" : "Show"}
              </button>
            </div>
          </div>

        </div>

        {recoveryMessage && (
          <p
            className="patient-success-message"
            role="status"
          >
            {recoveryMessage}
          </p>
        )}

        {recoveryError && (
          <p className="auth-error" role="alert">
            {recoveryError}
          </p>
        )}

        <button
          type="submit"
          className="patient-primary-btn"
          disabled={savingRecovery}
        >
          {savingRecovery
            ? "Saving Recovery Code..."
            : "Save Recovery Code"}
        </button>

      </form>
    </div>
  );
}

export default PatientProfile;
