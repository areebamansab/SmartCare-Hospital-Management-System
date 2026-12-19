
import React, { useEffect, useState } from "react";
import API from "../../services/api";
import "./DoctorPages.css";

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function DoctorAvailability() {
  const [availability, setAvailability] = useState({
    days: [],
    startTime: "09:00",
    endTime: "17:00",
    slotDuration: 30,
  });

  const [schedules, setSchedules] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState("");

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/availability/my");

      setSchedules(
        Array.isArray(response.data.schedules)
          ? response.data.schedules
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load availability."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailability();
  }, []);

  const handleDayChange = (day) => {
    setAvailability((previous) => ({
      ...previous,
      days: previous.days.includes(day)
        ? previous.days.filter((item) => item !== day)
        : [...previous.days, day],
    }));

    setMessage("");
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setAvailability((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (availability.days.length === 0) {
      setError("Please select at least one available day.");
      return;
    }

    if (availability.startTime >= availability.endTime) {
      setError("End time must be later than start time.");
      return;
    }

    const duration = Number(availability.slotDuration);

    if (!Number.isInteger(duration) || duration < 5) {
      setError("Slot duration must be at least 5 minutes.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");
      setError("");

      for (const day of availability.days) {
        const existingSchedule = schedules.find(
          (item) => item.dayOfWeek === day
        );

        const scheduleData = {
          dayOfWeek: day,
          startTime: availability.startTime,
          endTime: availability.endTime,
          slotDuration: duration,
          isActive: true,
        };

        if (existingSchedule) {
          await API.put(
            `/availability/${existingSchedule._id}`,
            scheduleData
          );
        } else {
          await API.post("/availability", scheduleData);
        }
      }

      await fetchAvailability();

      setMessage("Availability saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save availability."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (scheduleId) => {
    if (deleting) return;

    try {
      setDeleting(scheduleId);
      setError("");
      setMessage("");

      await API.delete(`/availability/${scheduleId}`);

      setSchedules((previous) =>
        previous.filter((item) => item._id !== scheduleId)
      );

      setMessage("Schedule deleted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete schedule."
      );
    } finally {
      setDeleting("");
    }
  };

  if (loading) {
    return (
      <div className="doctor-page">
        Loading availability...
      </div>
    );
  }

  return (
    <div className="doctor-page">
      <div className="doctor-page-heading">
        <h1>Doctor Availability</h1>
        <p>Set your consultation days, timings and slot duration.</p>
      </div>

      <form className="doctor-form-card" onSubmit={handleSubmit}>
        <h2>Available Days</h2>

        <div className="doctor-days-grid">
          {weekdays.map((day) => (
            <label className="doctor-day-option" key={day}>
              <input
                type="checkbox"
                checked={availability.days.includes(day)}
                onChange={() => handleDayChange(day)}
                disabled={saving}
              />
              <span>{day}</span>
            </label>
          ))}
        </div>

        <h2 className="doctor-form-subheading">
          Consultation Timings
        </h2>

        <div className="doctor-form-grid">
          <div className="doctor-field">
            <label htmlFor="startTime">Start Time</label>
            <input
              id="startTime"
              type="time"
              name="startTime"
              value={availability.startTime}
              onChange={handleChange}
              required
              disabled={saving}
            />
          </div>

          <div className="doctor-field">
            <label htmlFor="endTime">End Time</label>
            <input
              id="endTime"
              type="time"
              name="endTime"
              value={availability.endTime}
              onChange={handleChange}
              required
              disabled={saving}
            />
          </div>

          <div className="doctor-field">
            <label htmlFor="slotDuration">
              Slot Duration (Minutes)
            </label>
            <input
              id="slotDuration"
              type="number"
              name="slotDuration"
              min="5"
              step="1"
              value={availability.slotDuration}
              onChange={handleChange}
              required
              disabled={saving}
            />
          </div>
        </div>

        {error && (
          <p className="doctor-error-message" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="doctor-success-message" role="status">
            {message}
          </p>
        )}

        <button
          type="submit"
          className="doctor-primary-btn"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Availability"}
        </button>
      </form>

      <div className="doctor-section-heading">
        <div>
          <h2>Saved Schedules</h2>
          <p>Your existing weekly availability.</p>
        </div>
      </div>

      <div className="doctor-appointments-list">
        {schedules.length > 0 ? (
          schedules.map((schedule) => (
            <div
              className="doctor-appointment-card"
              key={schedule._id}
            >
              <div>
                <h3>{schedule.dayOfWeek}</h3>
                <p>
                  Time: {schedule.startTime} - {schedule.endTime}
                </p>
                <p>
                  Slot: {schedule.slotDuration} minutes
                </p>
                <p>
                  Status: {schedule.isActive ? "Active" : "Inactive"}
                </p>
              </div>

              <button
                type="button"
                className="doctor-reject-btn"
                onClick={() => handleDelete(schedule._id)}
                disabled={Boolean(deleting)}
              >
                {deleting === schedule._id ? "Deleting..." : "Delete"}
              </button>
            </div>
          ))
        ) : (
          <p className="doctor-empty-message">
            No schedules saved yet.
          </p>
        )}
      </div>
    </div>
  );
}

export default DoctorAvailability;
