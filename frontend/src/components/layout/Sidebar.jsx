
import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const sidebarLinks = {
  patient: [
    { label: "Dashboard", path: "/patient/dashboard", icon: "▦" },
    { label: "My Profile", path: "/patient/profile", icon: "◉" },
    { label: "Find Doctors", path: "/patient/find-doctors", icon: "⚕" },
    { label: "Book Appointment", path: "/patient/book-appointment", icon: "+" },
    { label: "My Appointments", path: "/patient/appointments", icon: "▤" },
    { label: "Queue Token", path: "/patient/queue-token", icon: "#" }
  ],

  doctor: [
    { label: "Dashboard", path: "/doctor/dashboard", icon: "▦" },
    { label: "Appointments", path: "/doctor/appointments", icon: "▤" },
    { label: "Availability", path: "/doctor/availability", icon: "◷" },
    { label: "My Profile", path: "/doctor/profile", icon: "◉" }
  ],

  admin: [
    { label: "Dashboard", path: "/admin/dashboard", icon: "▦" },
    { label: "Manage Doctors", path: "/admin/doctors", icon: "⚕" },
    { label: "Manage Patients", path: "/admin/patients", icon: "♙" },
    { label: "Departments", path: "/admin/departments", icon: "▤" },
    { label: "Appointments", path: "/admin/appointments", icon: "◷" },
    { label: "Hospital Settings", path: "/admin/settings", icon: "⚙" }
  ]
};

function Sidebar({ role, onClose }) {
  const links = sidebarLinks[role] || [];

  const formattedRole = role
    ? role.charAt(0).toUpperCase() + role.slice(1)
    : "User";

  return (
    <aside className="dashboard-sidebar">

      {/* Sidebar Brand */}
      <div className="sidebar-brand">
        <span className="sidebar-brand-icon" aria-hidden="true">
          ✚
        </span>

        <span className="sidebar-brand-text">
          SmartCare
        </span>
      </div>

      {/* Sidebar Role */}
      <div className="sidebar-role">
        <span className="sidebar-role-dot"></span>
        {formattedRole} Panel
      </div>

      {/* Navigation */}
      <nav
        className="sidebar-navigation"
        aria-label={`${formattedRole} navigation`}
      >
        <div className="sidebar-section-label">
          MAIN MENU
        </div>

        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.label === "Dashboard"}
            onClick={() => onClose?.()}
            className={({ isActive }) =>
              isActive
                ? "sidebar-link active"
                : "sidebar-link"
            }
          >
            <span
              className="sidebar-link-icon"
              aria-hidden="true"
            >
              {link.icon}
            </span>

            <span className="sidebar-link-label">
              {link.label}
            </span>

            <span className="sidebar-active-indicator"></span>
          </NavLink>
        ))}
      </nav>

      {/* Sidebar Bottom */}
      <div className="sidebar-bottom">
        <div className="sidebar-bottom-icon">
          ✚
        </div>

        <div className="sidebar-bottom-content">
          <h4>SmartCare</h4>
          <p>Healthcare Management</p>
        </div>
      </div>

    </aside>
  );
}

export default Sidebar;
