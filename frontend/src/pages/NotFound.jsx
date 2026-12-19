
import { Link } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  return (
    <div className="not-found-page">
      <div className="not-found-card">
        <h1 role="status">404</h1>

        <h2>Page Not Found</h2>

        <p>
          Sorry! The page you are looking for
          does not exist or may have been moved.
        </p>

        <Link to="/" className="not-found-button">
          Go to Home
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
