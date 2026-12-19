
import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { NotificationContext } from "../../context/NotificationContext";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { login, logout } = useAuth();
  const { showNotification } = useContext(NotificationContext);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "patient",
  });

  const [showPassword, setShowPassword] = useState(false);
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
    }));
  }

  function validateForm() {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password =
        "Password must contain at least 8 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const user = await login(
        formData.email.trim(),
        formData.password
      );

      if (user.role !== formData.role) {
        logout();

        showNotification(
          `This account does not belong to ${formData.role} role.`,
          "error"
        );

        return;
      }

      showNotification("Login successful!", "success");

      if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (user.role === "doctor") {
        navigate("/doctor/dashboard", { replace: true });
      } else {
        navigate("/patient/dashboard", { replace: true });
      }
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Login failed. Please try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        {/* SMARTCARE BRANDING */}
        <div className="auth-brand">
          <div className="auth-logo">
            <span className="medical-cross">+</span>
          </div>

          <div className="brand-name">
            <h2>Smart<span>Care</span></h2>
            <p>HOSPITAL MANAGEMENT SYSTEM</p>
          </div>
        </div>

        {/* LOGIN HEADING */}
        <div className="auth-heading">
          <h1>Welcome Back!</h1>
          <p>Sign in to continue to your SmartCare account.</p>
        </div>

        <form onSubmit={handleSubmit}>

          {/* EMAIL */}
          <div className="auth-form-group">
            <label htmlFor="login-email">
              Email Address
            </label>

            <input
              id="login-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? "login-email-error" : undefined
              }
            />

            {errors.email && (
              <span
                id="login-email-error"
                className="auth-error"
                role="alert"
              >
                {errors.email}
              </span>
            )}
          </div>

          {/* PASSWORD */}
          <div className="auth-form-group">
            <label htmlFor="login-password">
              Password
            </label>

            <div className="password-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.password && (
              <span
                id="login-password-error"
                className="auth-error"
                role="alert"
              >
                {errors.password}
              </span>
            )}
          </div>

          {/* FORGOT PASSWORD */}
          <div className="forgot-password-link">
            <Link to="/forgot-password">
              Forgot Password?
            </Link>
          </div>

          {/* ROLE */}
          <div className="auth-form-group">
            <label htmlFor="login-role">
              Login As
            </label>

            <select
              id="login-role"
              name="role"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login to Account"}
          </button>

        </form>

        {/* REGISTER LINK */}
        <p className="auth-switch">
          Don't have an account?
          <Link to="/register"> Create Account</Link>
        </p>

        <div className="auth-divider"></div>

        <Link to="/" className="auth-home-link">
          ← Back to Home
        </Link>

      </div>
    </div>
  );
}

export default Login;
