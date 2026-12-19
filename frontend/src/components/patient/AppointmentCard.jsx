
import "./AppointmentCard.css";

function AppointmentCard({ appointment = {} }) {
  const doctorName =
    appointment.doctor?.user?.name || "Doctor";

  const departmentName =
    appointment.department?.name || "Department";

  const appointmentDate = appointment.appointmentDate
    ? new Date(appointment.appointmentDate).toLocaleDateString(
        "en-PK",
        {
          day: "numeric",
          month: "short",
          year: "numeric",
        }
      )
    : "Not available";

  const status = (
    appointment.status || "pending"
  ).toLowerCase();

  return (
    <div className="appointment-card">
      <div>
        <h3>Dr. {doctorName}</h3>

        <p>{departmentName}</p>

        <p>Date: {appointmentDate}</p>

        <p>
          Time: {appointment.timeSlot || "Not available"}
        </p>

        <p>
          Token: {appointment.tokenNumber ?? "Not assigned"}
        </p>
      </div>

      <span
        className={`appointment-status ${status}`}
        role="status"
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    </div>
  );
}

export default AppointmentCard;
