
import "./Notification.css";

function Notification({ notification, onClose }) {

  if (!notification) {
    return null;
  }

  return (
    <div
      className={`notification notification-${notification.type}`}
      role="alert"
    >
      <span>{notification.message}</span>

      <button
        onClick={onClose}
        aria-label="Close notification"
        type="button"
      >
        ×
      </button>

    </div>
  );
}

export default Notification;
