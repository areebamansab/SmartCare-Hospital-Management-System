
import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [formData, setFormData] = useState({
    email: "",
    recoveryCode: "",
    password: "",
    confirmPassword: "",
  });

  const [showRecoveryCode, setShowRecoveryCode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const cleanEmail = formData.email.trim().toLowerCase();

    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(cleanEmail)) {
      setError("Please enter a valid Gmail address.");
      return;
    }

    if (!formData.recoveryCode.trim()) {
      setError("Please enter your Recovery Code.");
      return;
    }

    if (formData.password.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/forgot-password", {
        email: cleanEmail,
        recoveryCode: formData.recoveryCode.trim(),
        password: formData.password,
      });

      setMessage(
        response.data.message ||
          "Password changed successfully. You can now login."
      );

      setFormData({
        email: "",
        recoveryCode: "",
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reset password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="forgot-password-card">

        <div className="forgot-password-heading">
          <div className="forgot-password-icon">✦</div>

          <h2>Forgot Password?</h2>

          <p>
            Verify your account using your registered Gmail and
            Recovery Code. Then create a new password.
          </p>
        </div>

        <form className="forgot-password-form" onSubmit={handleSubmit}>

          <div className="forgot-password-group">
            <label htmlFor="recovery-email">
              Registered Gmail Address
            </label>

            <input
              id="recovery-email"
              type="email"
              name="email"
              placeholder="Enter your registered Gmail"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="forgot-password-group">
            <label htmlFor="recovery-code">
              Recovery Code
            </label>

            <div className="forgot-password-input-wrapper">
              <input
                id="recovery-code"
                type={showRecoveryCode ? "text" : "password"}
                name="recoveryCode"
                placeholder="Enter your Recovery Code"
                value={formData.recoveryCode}
                onChange={handleChange}
                autoComplete="off"
                required
              />

              <button
                type="button"
                className="forgot-password-toggle"
                onClick={() =>
                  setShowRecoveryCode((previous) => !previous)
                }
                aria-label={
                  showRecoveryCode
                    ? "Hide recovery code"
                    : "Show recovery code"
                }
              >
                {showRecoveryCode ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="forgot-password-group">
            <label htmlFor="new-password">
              New Password
            </label>

            <div className="forgot-password-input-wrapper">
              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your new password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength="8"
                required
              />

              <button
                type="button"
                className="forgot-password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="forgot-password-group">
            <label htmlFor="confirm-new-password">
              Confirm New Password
            </label>

            <div className="forgot-password-input-wrapper">
              <input
                id="confirm-new-password"
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your new password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                minLength="8"
                required
              />

              <button
                type="button"
                className="forgot-password-toggle"
                onClick={() =>
                  setShowConfirmPassword((previous) => !previous)
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p className="forgot-password-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="forgot-password-success" role="status">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="forgot-password-submit"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify & Reset Password"}
          </button>
        </form>

        <div className="forgot-password-switch">
          Remember your password?{" "}
          <Link to="/login">Login</Link>
        </div>

        <Link to="/" className="forgot-password-home">
          ← Back to Home
        </Link>

      </div>
    </div>
  );
}

export default ForgotPassword;
