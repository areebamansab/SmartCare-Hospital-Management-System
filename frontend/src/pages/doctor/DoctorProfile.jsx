import React, { useState, useEffect } from "react";
import API from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import "./DoctorPages.css";

function DoctorProfile() {
  const { updateUser } = useAuth();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    specialization: "",
    department: "",
    experienceYears: "",
    qualification: "",
    consultationFee: "",
    bio: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Recovery Code states
  const [recoveryData, setRecoveryData] = useState({
    currentPassword: "",
    recoveryCode: "",
    confirmRecoveryCode: "",
  });

  const [savingRecovery, setSavingRecovery] = useState(false);
  const [recoveryMessage, setRecoveryMessage] = useState("");
  const [recoveryError, setRecoveryError] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showRecoveryCode, setShowRecoveryCode] =
    useState(false);

  const [showConfirmCode, setShowConfirmCode] =
    useState(false);

  const [showRecoverySettings, setShowRecoverySettings] =
    useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        const response = await API.get("/doctors/my-profile");
        const doctor = response.data;

        if (!isMounted) return;

        setProfile({
          name: doctor.user?.name || "",
          email: doctor.user?.email || "",
          phone: doctor.user?.phone || "",
          specialization: doctor.specialization || "",
          department: doctor.department?.name || "",
          experienceYears: doctor.experienceYears ?? 0,
          qualification: doctor.qualification || "",
          consultationFee: doctor.consultationFee ?? 0,
          bio: doctor.bio || "",
        });
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load doctor profile."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (
      !profile.name.trim() ||
      !profile.specialization.trim() ||
      !profile.qualification.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const experience = Number(profile.experienceYears);

    if (!Number.isInteger(experience) || experience < 0) {
      setError(
        "Experience must be a valid non-negative number."
      );
      return;
    }

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await API.put("/doctors/my-profile", {
        name: profile.name.trim(),
        phone: profile.phone.trim(),
        specialization: profile.specialization.trim(),
        qualification: profile.qualification.trim(),
        experienceYears: experience,
        bio: profile.bio.trim(),
      });

      const updatedDoctor = response.data.doctor;

      const updatedUser = {
        id: updatedDoctor.user._id,
        name: updatedDoctor.user.name,
        email: updatedDoctor.user.email,
        phone: updatedDoctor.user.phone,
        role: "doctor",
      };

      updateUser(updatedUser);

      setProfile((previous) => ({
        ...previous,
        name: updatedDoctor.user.name,
        phone: updatedDoctor.user.phone || "",
        specialization: updatedDoctor.specialization,
        qualification: updatedDoctor.qualification,
        experienceYears: updatedDoctor.experienceYears,
        bio: updatedDoctor.bio || "",
      }));

      setMessage("Doctor profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update doctor profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // Recovery Code input changes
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

    const cleanRecoveryCode = recoveryCode.trim();

    if (
      cleanRecoveryCode.length < 10 ||
      cleanRecoveryCode.length > 128
    ) {
      setRecoveryError(
        "Recovery Code must be between 10 and 128 characters."
      );
      return;
    }

    if (
      cleanRecoveryCode !== confirmRecoveryCode.trim()
    ) {
      setRecoveryError("Recovery Codes do not match.");
      return;
    }

    try {
      setSavingRecovery(true);

      const response = await API.put("/auth/recovery-code", {
        currentPassword,
        recoveryCode: cleanRecoveryCode,
      });

      setRecoveryMessage(
        response.data.message ||
          "Recovery Code saved successfully!"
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
      setSavingRecovery(false);
    }
  };

  if (loading) {
    return (
      <div className="doctor-page">
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="doctor-page">
      <div className="doctor-page-heading">
        <h1>Doctor Profile</h1>
        <p>View and update your professional information.</p>
      </div>

      {/* PROFESSIONAL PROFILE */}
      <form
        className="doctor-form-card"
        onSubmit={handleSubmit}
      >
        <div className="doctor-profile-avatar">
          {profile.name.charAt(0).toUpperCase()}
        </div>

        <h2>Personal Information</h2>

        <div className="doctor-form-grid">
          <div className="doctor-field">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              name="name"
              value={profile.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="doctor-field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={profile.email}
              readOnly
            />
          </div>

          <div className="doctor-field">
            <label htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              name="phone"
              value={profile.phone}
              onChange={handleChange}
            />
          </div>

          <div className="doctor-field">
            <label htmlFor="specialization">
              Specialization
            </label>
            <input
              id="specialization"
              name="specialization"
              value={profile.specialization}
              onChange={handleChange}
              required
            />
          </div>

          <div className="doctor-field">
            <label htmlFor="department">
              Department (Admin managed)
            </label>
            <input
              id="department"
              value={profile.department}
              readOnly
            />
          </div>

          <div className="doctor-field">
            <label htmlFor="experienceYears">
              Experience (Years)
            </label>
            <input
              id="experienceYears"
              type="number"
              name="experienceYears"
              min="0"
              step="1"
              value={profile.experienceYears}
              onChange={handleChange}
              required
            />
          </div>

          <div className="doctor-field doctor-full-width">
            <label htmlFor="qualification">
              Qualifications
            </label>
            <input
              id="qualification"
              name="qualification"
              value={profile.qualification}
              onChange={handleChange}
              required
            />
          </div>

          <div className="doctor-field">
            <label htmlFor="consultationFee">
              Consultation Fee (Admin managed)
            </label>
            <input
              id="consultationFee"
              type="number"
              value={profile.consultationFee}
              readOnly
            />
          </div>

          <div className="doctor-field doctor-full-width">
            <label htmlFor="bio">Professional Bio</label>
            <textarea
              id="bio"
              name="bio"
              value={profile.bio}
              onChange={handleChange}
              rows="4"
            />
          </div>
        </div>

        {error && (
          <p className="doctor-error-message" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="doctor-success-message" role="status">
            {message}
          </p>
        )}

        <button
          type="submit"
          className="doctor-primary-btn"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>

      {/* RECOVERY CODE SETTINGS BUTTON */}
      <div style={{ marginTop: "25px" }}>
        <button
          type="button"
          className="doctor-primary-btn"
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

      {/* RECOVERY CODE FORM - Opens on Button Click */}
      {showRecoverySettings && (
        <form
          className="doctor-form-card"
          onSubmit={handleRecoverySubmit}
          style={{ marginTop: "25px" }}
        >
          <h2>Recovery Code Settings</h2>

          <p>
            Set a private Recovery Code to recover your account
            if you forget your password.
          </p>

          <p>
            Your Recovery Code is private. The administrator
            cannot view it.
          </p>

          <div className="doctor-form-grid">
            <div className="doctor-field">
              <label htmlFor="doctorCurrentPassword">
                Current Password
              </label>

              <div style={{ position: "relative" }}>
                <input
                  id="doctorCurrentPassword"
                  type={
                    showCurrentPassword ? "text" : "password"
                  }
                  name="currentPassword"
                  value={recoveryData.currentPassword}
                  onChange={handleRecoveryChange}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  required
                  style={{ paddingRight: "75px" }}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowCurrentPassword(!showCurrentPassword)
                  }
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                >
                  {showCurrentPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="doctor-field">
              <label htmlFor="doctorRecoveryCode">
                New Recovery Code
              </label>

              <div style={{ position: "relative" }}>
                <input
                  id="doctorRecoveryCode"
                  type={
                    showRecoveryCode ? "text" : "password"
                  }
                  name="recoveryCode"
                  value={recoveryData.recoveryCode}
                  onChange={handleRecoveryChange}
                  placeholder="Enter new Recovery Code"
                  autoComplete="new-password"
                  minLength={10}
                  maxLength={128}
                  required
                  style={{ paddingRight: "75px" }}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowRecoveryCode(!showRecoveryCode)
                  }
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                >
                  {showRecoveryCode ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="doctor-field">
              <label htmlFor="doctorConfirmRecoveryCode">
                Confirm Recovery Code
              </label>

              <div style={{ position: "relative" }}>
                <input
                  id="doctorConfirmRecoveryCode"
                  type={
                    showConfirmCode ? "text" : "password"
                  }
                  name="confirmRecoveryCode"
                  value={recoveryData.confirmRecoveryCode}
                  onChange={handleRecoveryChange}
                  placeholder="Confirm Recovery Code"
                  autoComplete="new-password"
                  minLength={10}
                  maxLength={128}
                  required
                  style={{ paddingRight: "75px" }}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmCode(!showConfirmCode)
                  }
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                >
                  {showConfirmCode ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          </div>

          {recoveryError && (
            <p className="doctor-error-message" role="alert">
              {recoveryError}
            </p>
          )}

          {recoveryMessage && (
            <p className="doctor-success-message" role="status">
              {recoveryMessage}
            </p>
          )}

          <button
            type="submit"
            className="doctor-primary-btn"
            disabled={savingRecovery}
          >
            {savingRecovery
              ? "Saving Recovery Code..."
              : "Save Recovery Code"}
          </button>
        </form>
      )}
    </div>
  );
}

export default DoctorProfile;