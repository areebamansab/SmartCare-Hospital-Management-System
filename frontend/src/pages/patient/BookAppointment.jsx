
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../../services/api";
import "./PatientPages.css";

function BookAppointment() {
  const location = useLocation();
  const navigate = useNavigate();

  const selectedDoctor = location.state?.doctor;

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState(selectedDoctor?._id || "");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [reason, setReason] = useState("");

  const [schedules, setSchedules] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toLocaleDateString("en-CA");

  // Load available doctors
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await API.get("/doctors/available");
        const fetchedDoctors = response.data || [];

        if (
          selectedDoctor?._id &&
          !fetchedDoctors.some(
            (doctor) => doctor._id === selectedDoctor._id
          )
        ) {
          setDoctors([selectedDoctor, ...fetchedDoctors]);
        } else {
          setDoctors(fetchedDoctors);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load doctors."
        );
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, [selectedDoctor]);

  // Load selected doctor's availability
  useEffect(() => {
    if (!doctorId) {
      setSchedules([]);
      return;
    }

    const fetchAvailability = async () => {
      try {
        setLoadingAvailability(true);
        setError("");
        setDate("");
        setTimeSlot("");

        const response = await API.get(
          `/availability/doctor/${doctorId}`
        );

        setSchedules(response.data.schedules || []);
      } catch (err) {
        setSchedules([]);
        setError(
          err.response?.data?.message ||
            "Unable to load doctor's availability."
        );
      } finally {
        setLoadingAvailability(false);
      }
    };

    fetchAvailability();
  }, [doctorId]);

  // Convert time into minutes
  const convertToMinutes = (time) => {
    if (!time) return null;

    const match = time.trim().match(
      /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i
    );

    if (!match) return null;

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const period = match[3]?.toUpperCase();

    if (minutes > 59) return null;

    if (period) {
      if (hours < 1 || hours > 12) return null;
      if (period === "AM" && hours === 12) hours = 0;
      if (period === "PM" && hours !== 12) hours += 12;
    } else if (hours > 23) {
      return null;
    }

    return hours * 60 + minutes;
  };

  // Format time
  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;

    return `${String(displayHours).padStart(2, "0")}:${String(
      mins
    ).padStart(2, "0")} ${period}`;
  };

  const weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const selectedDay = date
    ? weekdays[new Date(`${date}T12:00:00`).getDay()]
    : "";

  const selectedSchedule = schedules.find(
    (schedule) =>
      schedule.dayOfWeek === selectedDay && schedule.isActive
  );

  // Generate time slots
  const generateTimeSlots = () => {
    if (!selectedSchedule) return [];

    const start = convertToMinutes(selectedSchedule.startTime);
    const end = convertToMinutes(selectedSchedule.endTime);
    const duration = Number(selectedSchedule.slotDuration);

    if (
      start === null ||
      end === null ||
      !Number.isInteger(duration) ||
      duration <= 0 ||
      start >= end
    ) {
      return [];
    }

    const slots = [];

    for (
      let current = start;
      current + duration <= end;
      current += duration
    ) {
      // Hide past slots when today is selected
      if (date === today) {
        const now = new Date();
        const currentMinutes =
          now.getHours() * 60 + now.getMinutes();

        if (current <= currentMinutes) continue;
      }

      slots.push(formatTime(current));
    }

    return slots;
  };

  const availableSlots = generateTimeSlots();

  // Submit appointment request
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!doctorId) {
      setError("Please select a doctor.");
      return;
    }

    if (!date || date < today) {
      setError("Please select a valid future date.");
      return;
    }

    if (!selectedSchedule) {
      setError("Doctor has no schedule for the selected day.");
      return;
    }

    if (!availableSlots.includes(timeSlot)) {
      setError("Please select a valid appointment time.");
      return;
    }

    if (!reason.trim()) {
      setError("Please enter the reason for your visit.");
      return;
    }

    try {
      setBooking(true);

      await API.post("/appointments", {
        doctor: doctorId,
        appointmentDate: date,
        timeSlot,
        reason: reason.trim(),
      });

      navigate("/patient/appointments", {
        state: { bookingSuccess: true },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to book appointment."
      );
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="patient-page">
      <div className="patient-page-heading">
        <h1>Book an Appointment</h1>
        <p>Choose a doctor and request your appointment.</p>
      </div>

      <form className="patient-form-card" onSubmit={handleSubmit}>
        <h2>Appointment Details</h2>

        <div className="patient-form-grid">
          {/* Select Doctor */}
          <div className="patient-field">
            <label htmlFor="doctor">Select Doctor</label>

            <select
              id="doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
              disabled={loadingDoctors}
            >
              <option value="">
                {loadingDoctors
                  ? "Loading doctors..."
                  : "Choose a doctor"}
              </option>

              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.user?.name || "Doctor"} -{" "}
                  {doctor.specialization}
                </option>
              ))}
            </select>
          </div>

          {/* Appointment Date */}
          <div className="patient-field">
            <label htmlFor="date">Appointment Date</label>

            <div className="appointment-date-wrapper">
              <input
                id="date"
                type="date"
                min={today}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setTimeSlot("");
                }}
                disabled={!doctorId || loadingAvailability}
                required
              />
            </div>
          </div>

          {/* Appointment Time */}
          <div className="patient-field">
            <label htmlFor="timeSlot">Appointment Time</label>

            <select
              id="timeSlot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              disabled={
                !date ||
                loadingAvailability ||
                availableSlots.length === 0
              }
              required
            >
              <option value="">Select a time</option>

              {availableSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>

            {loadingAvailability && (
              <p>Loading availability...</p>
            )}

            {date &&
              !loadingAvailability &&
              !selectedSchedule && (
                <p>No schedule available for {selectedDay}.</p>
              )}

            {date &&
              selectedSchedule &&
              availableSlots.length === 0 && (
                <p>No valid time slots available.</p>
              )}
          </div>

          {/* Reason for Visit */}
          <div className="patient-field">
            <label htmlFor="reason">Reason for Visit</label>

            <input
              id="reason"
              type="text"
              placeholder="Enter reason for appointment"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={300}
              required
            />
          </div>
        </div>

        {error && (
          <p className="patient-error-message" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="patient-primary-btn"
          disabled={
            booking ||
            loadingDoctors ||
            loadingAvailability ||
            !doctorId
          }
        >
          {booking
            ? "Booking..."
            : "Submit Appointment Request"}
        </button>
      </form>
    </div>
  );
}

export default BookAppointment;
