
import { useContext, useEffect, useState } from "react";

import {
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

// Protected Route
import ProtectedRoute from "./components/ProtectedRoute";

// Portal Layout
import PortalLayout from "./components/layout/PortalLayout";

// Loading Spinner
import LoadingSpinner from "./components/common/LoadingSpinner";
import "./NavigationLoader.css";

// Patient Pages
import BookAppointment from "./pages/patient/BookAppointment";
import MyAppointments from "./pages/patient/MyAppointments";
import QueueToken from "./pages/patient/QueueToken";
import PatientDashboard from "./pages/patient/PatientDashboard";
import PatientProfile from "./pages/patient/PatientProfile";
import FindDoctors from "./pages/patient/FindDoctors";

// Doctor Pages
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import ManageAppointments from "./pages/doctor/ManageAppointments";
import DoctorAvailability from "./pages/doctor/DoctorAvailability";
import DoctorProfile from "./pages/doctor/DoctorProfile";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageDoctors from "./pages/admin/ManageDoctors";
import ManagePatients from "./pages/admin/ManagePatients";
import ManageDepartments from "./pages/admin/ManageDepartments";
import AdminManageAppointments from "./pages/admin/ManageAppointments";
import HospitalSettings from "./pages/admin/HospitalSettings";

// Public Pages
import Home from "./pages/public/Home";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import ForgotPassword from "./pages/public/ForgotPassword";

// Other
import NotFound from "./pages/NotFound";
import { NotificationContext } from "./context/NotificationContext";
import Notification from "./components/common/Notification";

// ==========================================
// ANIMATED ROUTES
// ==========================================

function AnimatedRoutes() {
  const location = useLocation();

  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    setIsNavigating(true);

    const timer = setTimeout(() => {
      setIsNavigating(false);
    }, 450);

    return () => clearTimeout(timer);

  }, [location.pathname]);

  return (
    <>
      {/* Navigation Loading Spinner */}

      {isNavigating && (
        <div
          className="navigation-loader-overlay"
          role="status"
          aria-live="polite"
          aria-label="Loading page"
        >
          <LoadingSpinner message="Opening your page..." />
        </div>
      )}

      {/* Page Content */}

      <div key={location.pathname} className="page-transition">

        <Routes location={location}>

          {/* PUBLIC PAGES */}

          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />

          {/* PATIENT PROTECTED ROUTES */}

          <Route
            element={<ProtectedRoute allowedRoles={["patient"]} />}
          >
            <Route element={<PortalLayout role="patient" />}>

              <Route
                path="/patient/dashboard"
                element={<PatientDashboard />}
              />

              <Route
                path="/patient/profile"
                element={<PatientProfile />}
              />

              <Route
                path="/patient/find-doctors"
                element={<FindDoctors />}
              />

              <Route
                path="/patient/book-appointment"
                element={<BookAppointment />}
              />

              <Route
                path="/patient/appointments"
                element={<MyAppointments />}
              />

              <Route
                path="/patient/queue-token"
                element={<QueueToken />}
              />

            </Route>
          </Route>

          {/* DOCTOR PROTECTED ROUTES */}

          <Route
            element={<ProtectedRoute allowedRoles={["doctor"]} />}
          >
            <Route element={<PortalLayout role="doctor" />}>

              <Route
                path="/doctor/dashboard"
                element={<DoctorDashboard />}
              />

              <Route
                path="/doctor/appointments"
                element={<ManageAppointments />}
              />

              <Route
                path="/doctor/availability"
                element={<DoctorAvailability />}
              />

              <Route
                path="/doctor/profile"
                element={<DoctorProfile />}
              />

            </Route>
          </Route>

          {/* ADMIN PROTECTED ROUTES */}

          <Route
            element={<ProtectedRoute allowedRoles={["admin"]} />}
          >
            <Route element={<PortalLayout role="admin" />}>

              <Route
                path="/admin/dashboard"
                element={<AdminDashboard />}
              />

              <Route
                path="/admin/doctors"
                element={<ManageDoctors />}
              />

              <Route
                path="/admin/patients"
                element={<ManagePatients />}
              />

              <Route
                path="/admin/departments"
                element={<ManageDepartments />}
              />

              <Route
                path="/admin/appointments"
                element={<AdminManageAppointments />}
              />

              <Route
                path="/admin/settings"
                element={<HospitalSettings />}
              />

            </Route>
          </Route>

          {/* 404 PAGE */}

          <Route path="*" element={<NotFound />} />

        </Routes>

      </div>
    </>
  );
}

// ==========================================
// MAIN APP
// ==========================================

function App() {
  const {
    notification,
    clearNotification,
  } = useContext(NotificationContext);

  return (
    <div className="app">

      <Notification
        notification={notification}
        onClose={clearNotification}
      />

      <AnimatedRoutes />

    </div>
  );
}

export default App;
