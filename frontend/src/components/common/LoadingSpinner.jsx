
import "./LoadingSpinner.css";

function LoadingSpinner({ message = "Loading..." }) {
  return (
    <div
      className="loading-container"
      role="status"
      aria-live="polite"
    >
      <div className="loading-spinner-wrapper">
        <div
          className="loading-spinner"
          aria-hidden="true"
        >
          <div className="loading-spinner-inner"></div>
        </div>

        <div className="loading-spinner-dot"></div>
      </div>

      <p className="loading-message">{message}</p>

      <span className="loading-subtext">
        Please wait a moment...
      </span>
    </div>
  );
}

export default LoadingSpinner;
