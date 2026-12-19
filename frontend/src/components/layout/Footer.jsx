
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-container">

        <div className="footer-about">
          <h2>
            ✚ Smart<span>Care</span>
          </h2>

          <p>
            Providing convenient healthcare management
            through a simple and reliable hospital
            management system.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>

          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <div className="footer-links">
          <h3>Our Services</h3>

          <Link to="/#departments">Departments</Link>
          <Link to="/#doctors">Find Doctors</Link>
          <Link to="/#about">About Hospital</Link>
        </div>

        <div className="footer-contact">
          <h3>Contact Us</h3>

          <p>Islamabad, Pakistan</p>
          <p>Phone: +92 300 1234567</p>
          <p>Email: info@smartcare.com</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} SmartCare Hospital.
          All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
