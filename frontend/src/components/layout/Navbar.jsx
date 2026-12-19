
import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const { user, isAuthenticated, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const closeMenu = () => {
    setMenuOpen(false);
  };

  // Get dashboard according to logged-in user's role
  const getDashboardPath = () => {
    switch (user?.role) {
      case "patient":
        return "/patient/dashboard";

      case "doctor":
        return "/doctor/dashboard";

      case "admin":
        return "/admin/dashboard";

      default:
        return "/";
    }
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/", { replace: true });
  };

  return (
    <nav className="navbar">
      <div className="nav-container">

        {/* BRAND LOGO */}
        <Link
          to="/"
          className="nav-logo"
          onClick={closeMenu}
          aria-label="SmartCare Home"
        >
          <span className="logo-icon">✚</span>

          <span className="logo-text">
            Smart<span>Care</span>
          </span>
        </Link>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className={`menu-toggle ${menuOpen ? "menu-open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={
            menuOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* NAVIGATION LINKS */}
        <div
          id="primary-navigation"
          className={`nav-links ${menuOpen ? "active" : ""}`}
        >
          <Link to="/#home" onClick={closeMenu}>
            Home
          </Link>

          <Link to="/#about" onClick={closeMenu}>
            About
          </Link>

          <Link to="/#departments" onClick={closeMenu}>
            Departments
          </Link>

          <Link to="/#doctors" onClick={closeMenu}>
            Doctors
          </Link>

          <Link to="/#contact" onClick={closeMenu}>
            Contact
          </Link>

          {/* MOBILE AUTHENTICATION BUTTONS */}
          <div className="mobile-nav-buttons">
            {isAuthenticated && user ? (
              <>
                <Link
                  to={getDashboardPath()}
                  className="mobile-dashboard-btn"
                  onClick={closeMenu}
                >
                  My Dashboard
                </Link>

                <button
                  type="button"
                  className="mobile-logout-btn"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="mobile-login-btn"
                  onClick={closeMenu}
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="mobile-register-btn"
                  onClick={closeMenu}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>

        {/* DESKTOP AUTHENTICATION BUTTONS */}
        <div className="nav-buttons">
          {isAuthenticated && user ? (
            <>
              <Link
                to={getDashboardPath()}
                className="nav-dashboard-btn"
                onClick={closeMenu}
              >
                <span className="nav-user-icon">●</span>

                <span className="nav-user-name">
                  {user.name}
                </span>
              </Link>

              <button
                type="button"
                className="logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="login-btn"
                onClick={closeMenu}
              >
                Login
              </Link>

              <Link
                to="/register"
                className="register-btn"
                onClick={closeMenu}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
