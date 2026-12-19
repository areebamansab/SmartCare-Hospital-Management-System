
import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { NotificationContext } from "../../context/NotificationContext";
import "./Register.css";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { showNotification } = useContext(NotificationContext);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    recoveryCode: "",
    confirmRecoveryCode: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showRecoveryCode, setShowRecoveryCode] = useState(false);
  const [showConfirmRecoveryCode, setShowConfirmRecoveryCode] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setErrors((previousErrors) => ({
      ...previousErrors,
      [name]: "",
      ...(name === "password" ? { confirmPassword: "" } : {}),
      ...(name === "recoveryCode" ? { confirmRecoveryCode: "" } : {}),
    }));
  }

  function validateForm() {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(formData.email.trim())
    ) {
      newErrors.email = "Only Gmail addresses ending with @gmail.com are allowed";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\+?[0-9\s-]{10,15}$/.test(formData.phone.trim())) {
      newErrors.phone = "Enter a valid phone number";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must contain at least 8 characters";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!formData.recoveryCode.trim()) {
      newErrors.recoveryCode = "Recovery Code is required";
    } else if (formData.recoveryCode.trim().length < 10) {
      newErrors.recoveryCode = "Recovery Code must contain at least 10 characters";
    }

    if (!formData.confirmRecoveryCode.trim()) {
      newErrors.confirmRecoveryCode = "Please confirm your Recovery Code";
    } else if (
      formData.recoveryCode.trim() !==
      formData.confirmRecoveryCode.trim()
    ) {
      newErrors.confirmRecoveryCode = "Recovery Codes do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const userData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        recoveryCode: formData.recoveryCode.trim(),
      };

      await register(userData);

      showNotification("Registration successful!", "success");

      navigate("/patient/dashboard", { replace: true });
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="register-page">
      <div className="register-card">

        {/* BRANDING */}
        <div className="register-heading">
          <div className="register-brand">
            <div className="register-logo">
              <span>+</span>
            </div>

            <div className="register-brand-name">
              <h2>
                Smart<span>Care</span>
              </h2>
              <p>HOSPITAL MANAGEMENT SYSTEM</p>
            </div>
          </div>

          <h1>Create Account</h1>
          <p className="register-subtitle">
            Register as a SmartCare patient
          </p>
        </div>

        <form className="register-form" onSubmit={handleSubmit}>

          {/* FULL NAME */}
          <div className="register-form-group">
            <label htmlFor="register-name">Full Name</label>

            <input
              id="register-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              required
            />

            {errors.name && (
              <span className="register-error" role="alert">
                {errors.name}
              </span>
            )}
          </div>

          {/* EMAIL */}
          <div className="register-form-group">
            <label htmlFor="register-email">Email Address</label>

            <input
              id="register-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your Gmail address"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              required
            />

            {errors.email && (
              <span className="register-error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          {/* PHONE */}
          <div className="register-form-group">
            <label htmlFor="register-phone">Phone Number</label>

            <input
              id="register-phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              required
            />

            {errors.phone && (
              <span className="register-error" role="alert">
                {errors.phone}
              </span>
            )}
          </div>

          {/* PASSWORD */}
          <div className="register-form-group">
            <label htmlFor="register-password">Password</label>

            <div className="register-password-wrapper">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                required
              />

              <button
                type="button"
                className="register-password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.password && (
              <span className="register-error" role="alert">
                {errors.password}
              </span>
            )}
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="register-form-group">
            <label htmlFor="register-confirm-password">
              Confirm Password
            </label>

            <div className="register-password-wrapper">
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
                required
              />

              <button
                type="button"
                className="register-password-toggle"
                onClick={() =>
                  setShowConfirmPassword((previous) => !previous)
                }
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.confirmPassword && (
              <span className="register-error" role="alert">
                {errors.confirmPassword}
              </span>
            )}
          </div>

          {/* RECOVERY CODE */}
          <div className="register-form-group">
            <label htmlFor="register-recovery-code">
              Create Recovery Code
            </label>

            <div className="register-password-wrapper">
              <input
                id="register-recovery-code"
                type={showRecoveryCode ? "text" : "password"}
                name="recoveryCode"
                value={formData.recoveryCode}
                onChange={handleChange}
                placeholder="Create a private recovery code"
                autoComplete="off"
                aria-invalid={Boolean(errors.recoveryCode)}
                required
              />

              <button
                type="button"
                className="register-password-toggle"
                onClick={() => setShowRecoveryCode((previous) => !previous)}
                aria-label={
                  showRecoveryCode ? "Hide recovery code" : "Show recovery code"
                }
              >
                {showRecoveryCode ? "Hide" : "Show"}
              </button>
            </div>

            <small className="register-help-text">
              Use at least 10 characters. Keep this code private and remember
              it. You will need it if you forget your password.
            </small>

            {errors.recoveryCode && (
              <span className="register-error" role="alert">
                {errors.recoveryCode}
              </span>
            )}
          </div>

          {/* CONFIRM RECOVERY CODE */}
          <div className="register-form-group">
            <label htmlFor="register-confirm-recovery-code">
              Confirm Recovery Code
            </label>

            <div className="register-password-wrapper">
              <input
                id="register-confirm-recovery-code"
                type={showConfirmRecoveryCode ? "text" : "password"}
                name="confirmRecoveryCode"
                value={formData.confirmRecoveryCode}
                onChange={handleChange}
                placeholder="Confirm your recovery code"
                autoComplete="off"
                aria-invalid={Boolean(errors.confirmRecoveryCode)}
                required
              />

              <button
                type="button"
                className="register-password-toggle"
                onClick={() =>
                  setShowConfirmRecoveryCode((previous) => !previous)
                }
                aria-label={
                  showConfirmRecoveryCode
                    ? "Hide recovery code"
                    : "Show recovery code"
                }
              >
                {showConfirmRecoveryCode ? "Hide" : "Show"}
              </button>
            </div>

            {errors.confirmRecoveryCode && (
              <span className="register-error" role="alert">
                {errors.confirmRecoveryCode}
              </span>
            )}
          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            className="register-submit-btn"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="register-switch">
          Already have an account?
          <Link to="/login"> Login</Link>
        </p>

        <Link to="/" className="register-home-link">
          ← Back to Home
        </Link>

      </div>
    </div>
  );
}

export default Register;
