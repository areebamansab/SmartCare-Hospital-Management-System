
import { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

import API from "../../services/api";
import Navbar from "../../components/layout/Navbar";
import AvailabilityChatbot from "../../components/AvailabilityChatbot";
import Footer from "../../components/layout/Footer";

import "./Home.css";

function Home() {
  const { user, isAuthenticated } = useContext(AuthContext);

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

  const dashboardPath = getDashboardPath();

  // Departments and Doctors
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [doctorsLoading, setDoctorsLoading] = useState(true);

  const [departmentsError, setDepartmentsError] = useState("");
  const [doctorsError, setDoctorsError] = useState("");

  // Fetch Home Page Data
  useEffect(() => {
    let isMounted = true;

    const fetchHomeData = async () => {
      // Fetch Departments
      try {
        const response = await API.get("/departments");

        const data = response.data;

        const departmentList = Array.isArray(data)
          ? data
          : data.departments || data.data?.departments || [];

        if (isMounted) {
          setDepartments(departmentList);
          setDepartmentsError("");
        }
      } catch (error) {
        console.error("Departments error:", error);

        if (isMounted) {
          setDepartmentsError("Unable to load departments. Please try again later.");
        }
      } finally {
        if (isMounted) {
          setDepartmentsLoading(false);
        }
      }

      // Fetch Doctors
      try {
        const response = await API.get("/doctors/available");

        const data = response.data;

        const doctorList = Array.isArray(data)
          ? data
          : data.doctors || data.data?.doctors || [];

        if (isMounted) {
          setDoctors(doctorList);
          setDoctorsError("");
        }
      } catch (error) {
        console.error("Doctors error:", error);

        if (isMounted) {
          setDoctorsError("Unable to load doctors. Please try again later.");
        }
      } finally {
        if (isMounted) {
          setDoctorsLoading(false);
        }
      }
    };

    fetchHomeData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Determine doctor navigation
  const getDoctorLink = () => {
    if (isAuthenticated && user?.role === "patient") {
      return "/patient/find-doctors";
    }

    if (isAuthenticated) {
      return dashboardPath;
    }

    return "/login";
  };

  return (
    <div className="home-page">

      <Navbar />

      <main>

        {/* =================================
            HERO SECTION
        ================================= */}

        <section className="hero-section" id="home">
          <div className="hero-container">

            <div className="hero-content">

              <span className="hero-tag">
                <span className="hero-tag-icon">✚</span>
                YOUR HEALTH, OUR PRIORITY
              </span>

              <h1>
                Better Healthcare,
                <span> Better Life.</span>
              </h1>

              <p>
                Welcome to SmartCare Hospital Management System.
                Find experienced doctors, explore medical
                departments and manage your appointments
                conveniently in one place.
              </p>

              <div className="hero-buttons">

                {isAuthenticated ? (
                  <Link
                    to={dashboardPath}
                    className="hero-primary-btn"
                  >
                    Go to Dashboard
                    <span>→</span>
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="hero-primary-btn"
                    >
                      Find a Doctor
                      <span>→</span>
                    </Link>

                    <Link
                      to="/register"
                      className="hero-secondary-btn"
                    >
                      Get Started
                    </Link>
                  </>
                )}

              </div>

              <div className="hero-features">
                <span>
                  <b>✓</b> Easy Appointments
                </span>

                <span>
                  <b>✓</b> Experienced Doctors
                </span>

                <span>
                  <b>✓</b> Patient Care
                </span>
              </div>

            </div>

            {/* HERO VISUAL */}

            <div className="hero-visual">

              <div className="hero-circle">
                <div className="hero-medical-icon">
                  ✚
                </div>
              </div>

              <div className="floating-card doctor-float">
                <span>👩‍⚕️</span>

                <div>
                  <strong>Expert Doctors</strong>
                  <small>Professional Medical Care</small>
                </div>
              </div>

              <div className="floating-card care-float">
                <span>💚</span>

                <div>
                  <strong>Patient First</strong>
                  <small>Your health matters</small>
                </div>
              </div>

            </div>

          </div>
        </section>


        {/* =================================
            HOSPITAL HIGHLIGHTS
        ================================= */}

        <section className="home-highlights">
          <div className="highlights-container">

            <div className="highlight-item">
              <span className="highlight-icon">🏥</span>

              <div>
                <h3>Smart Healthcare</h3>
                <p>Organized hospital services</p>
              </div>
            </div>

            <div className="highlight-item">
              <span className="highlight-icon">👨‍⚕️</span>

              <div>
                <h3>Medical Professionals</h3>
                <p>Find available doctors</p>
              </div>
            </div>

            <div className="highlight-item">
              <span className="highlight-icon">📅</span>

              <div>
                <h3>Easy Booking</h3>
                <p>Convenient appointments</p>
              </div>
            </div>

            <div className="highlight-item">
              <span className="highlight-icon">💚</span>

              <div>
                <h3>Patient Focused</h3>
                <p>Healthcare made simpler</p>
              </div>
            </div>

          </div>
        </section>


        {/* =================================
            ABOUT SECTION
        ================================= */}

        <section className="about-section" id="about">
          <div className="section-container">

            <div className="about-content">

              <span className="section-tag">
                ABOUT SMARTCARE
              </span>

              <h2>
                Healthcare Management
                <span> Made Simple</span>
              </h2>

              <p>
                SmartCare is designed to make hospital
                management easier for patients, doctors
                and administrators.
              </p>

              <p>
                Patients can search for doctors and book
                appointments. Doctors can manage requests
                and availability, while administrators can
                manage hospital records.
              </p>

              <Link
                to={isAuthenticated ? dashboardPath : "/register"}
                className="section-button"
              >
                {isAuthenticated
                  ? "Open Dashboard →"
                  : "Join SmartCare →"}
              </Link>

            </div>

            <div className="about-visual">

              <div className="about-icon">🏥</div>

              <h3>Smart Healthcare</h3>

              <p>
                Simple. Organized. Accessible.
              </p>

              <div className="about-decoration">
                <span>✚</span>
              </div>

            </div>

          </div>
        </section>


        {/* =================================
            DEPARTMENTS SECTION
        ================================= */}

        <section
          className="departments-section"
          id="departments"
        >
          <div className="section-container">

            <div className="section-heading">

              <span className="section-tag">
                OUR DEPARTMENTS
              </span>

              <h2>
                Explore Our Medical Departments
              </h2>

              <p>
                Find the right medical department for your
                healthcare needs.
              </p>

            </div>

            <div className="department-grid">

              {departmentsLoading ? (
                <div className="home-loading-state" role="status">
                  <div className="home-spinner"></div>
                  <p>Loading departments...</p>
                </div>

              ) : departmentsError ? (
                <div className="home-message error-message" role="alert">
                  <span>!</span>
                  <p>{departmentsError}</p>
                </div>

              ) : departments.length === 0 ? (
                <div className="home-message">
                  <span>🏥</span>
                  <p>No departments available yet.</p>
                </div>

              ) : (

                departments.map((department) => (
                  <div
                    className="department-card"
                    key={department._id}
                  >

                    <div className="department-icon">
                      {department.icon || "🩺"}
                    </div>

                    <h3>{department.name}</h3>

                    <p>
                      {department.description ||
                        "Medical care and treatment services."}
                    </p>

                    <Link
                      to={getDoctorLink()}
                      className="department-link"
                    >
                      Explore Doctors →
                    </Link>

                  </div>
                ))

              )}

            </div>

          </div>
        </section>


        {/* =================================
            DOCTORS SECTION
        ================================= */}

        <section className="doctors-section" id="doctors">
          <div className="section-container">

            <div className="section-heading">

              <span className="section-tag">
                OUR MEDICAL TEAM
              </span>

              <h2>Meet Our Doctors</h2>

              <p>
                Meet the doctors available at SmartCare Hospital.
              </p>

            </div>

            <div className="doctors-grid">

              {doctorsLoading ? (
                <div className="home-loading-state" role="status">
                  <div className="home-spinner"></div>
                  <p>Loading doctors...</p>
                </div>

              ) : doctorsError ? (
                <div className="home-message error-message" role="alert">
                  <span>!</span>
                  <p>{doctorsError}</p>
                </div>

              ) : doctors.length === 0 ? (
                <div className="home-message">
                  <span>👨‍⚕️</span>
                  <p>No doctors available yet.</p>
                </div>

              ) : (

                doctors.map((doctor) => (
                  <div
                    className="doctor-card"
                    key={doctor._id}
                  >

                    <div className="doctor-avatar">
                      👨‍⚕️
                    </div>

                    <span className="doctor-available-label">
                      <span></span>
                      Available Doctor
                    </span>

                    <h3>
                      {doctor.user?.name ||
                        doctor.name ||
                        "Doctor"}
                    </h3>

                    <span className="doctor-specialization">
                      {doctor.specialization ||
                        doctor.department?.name ||
                        "Medical Specialist"}
                    </span>

                    <p>
                      {doctor.experience
                        ? `${doctor.experience} Years Experience`
                        : "Available for appointments"}
                    </p>

                    <Link
                      to={getDoctorLink()}
                      className="doctor-button"
                    >
                      View Doctors →
                    </Link>

                  </div>
                ))

              )}

            </div>

          </div>
        </section>


        {/* =================================
            WHY CHOOSE SMARTCARE
        ================================= */}

        <section className="why-section">
          <div className="section-container">

            <div className="section-heading">

              <span className="section-tag">
                WHY SMARTCARE
              </span>

              <h2>Healthcare Made Convenient</h2>

              <p>
                Everything you need to manage your
                healthcare journey in one place.
              </p>

            </div>

            <div className="why-grid">

              <div className="why-card">

                <span>📅</span>

                <h3>Easy Appointments</h3>

                <p>
                  Book and manage your appointments easily
                  through the patient portal.
                </p>

              </div>

              <div className="why-card">

                <span>👨‍⚕️</span>

                <h3>Find Doctors</h3>

                <p>
                  Search available doctors by name and
                  medical specialization.
                </p>

              </div>

              <div className="why-card">

                <span>📋</span>

                <h3>Organized Records</h3>

                <p>
                  Access your appointment information
                  through your personal dashboard.
                </p>

              </div>

            </div>

          </div>
        </section>


        {/* =================================
            CALL TO ACTION
        ================================= */}

        <section className="cta-section">

          <div className="cta-content">

            <span className="cta-tag">
              YOUR HEALTH MATTERS
            </span>

            <h2>
              Take the First Step Towards
              Better Healthcare
            </h2>

            <p>
              {isAuthenticated
                ? "Access your SmartCare dashboard and manage your activities."
                : "Register with SmartCare and manage your appointments conveniently."}
            </p>

            <Link
              to={isAuthenticated ? dashboardPath : "/register"}
              className="cta-button"
            >
              {isAuthenticated
                ? "Go to Your Dashboard →"
                : "Create Your Account →"}
            </Link>

          </div>

        </section>

      </main>

      {/* AVAILABILITY CHATBOT */}
      <AvailabilityChatbot />

      {/* FOOTER */}
      <Footer />

    </div>
  );
}

export default Home;
