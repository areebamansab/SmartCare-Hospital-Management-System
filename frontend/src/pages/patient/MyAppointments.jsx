
import {
  useCallback,
  useEffect,
  useState,
  useContext,
} from "react";

import { useLocation } from "react-router-dom";

import API from "../../services/api";
import { NotificationContext } from "../../context/NotificationContext";
import ConfirmationModal from "../../components/common/ConfirmationModal";
import "./PatientPages.css";

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cancellingId, setCancellingId] = useState(null);
  const [selectedAppointmentId, setSelectedAppointmentId] =
    useState(null);

  // Review states
  const [reviewedAppointmentIds, setReviewedAppointmentIds] =
    useState([]);

  const [selectedReviewAppointment, setSelectedReviewAppointment] =
    useState(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const location = useLocation();
  const { showNotification } = useContext(NotificationContext);

  // Fetch appointments and existing reviews
  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/appointments/my");

      const appointmentList = Array.isArray(response.data)
        ? response.data
        : [];

      setAppointments(appointmentList);

      // Find completed appointments
      const completedAppointments = appointmentList.filter(
        (appointment) => appointment.status === "completed"
      );

      // Get unique doctor IDs
      const doctorIds = [
        ...new Set(
          completedAppointments
            .map((appointment) => appointment.doctor?._id)
            .filter(Boolean)
        ),
      ];

      // Fetch reviews for each doctor
      const reviewResponses = await Promise.all(
        doctorIds.map((doctorId) =>
          API.get(`/reviews/doctor/${doctorId}`)
        )
      );

      // Collect appointment IDs that already have reviews
      const reviewedIds = reviewResponses.flatMap((reviewResponse) =>
        (reviewResponse.data?.reviews || []).map((review) =>
          String(review.appointment)
        )
      );

      setReviewedAppointmentIds(reviewedIds);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your appointments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // Cancel appointment
  const handleCancel = async () => {
    if (!selectedAppointmentId) return;

    try {
      setCancellingId(selectedAppointmentId);

      await API.patch(
        `/appointments/${selectedAppointmentId}/cancel`
      );

      setSelectedAppointmentId(null);

      showNotification(
        "Appointment cancelled successfully!",
        "success"
      );

      await fetchAppointments();
    } catch (err) {
      showNotification(
        err.response?.data?.message ||
          "Unable to cancel appointment.",
        "error"
      );
    } finally {
      setCancellingId(null);
    }
  };

  // Open review modal
  const openReviewModal = (appointment) => {
    setSelectedReviewAppointment(appointment);
    setRating(5);
    setComment("");
  };

  // Submit review
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!selectedReviewAppointment) return;

    try {
      setSubmittingReview(true);

      await API.post("/reviews", {
        appointment: selectedReviewAppointment._id,
        rating,
        comment: comment.trim(),
      });

      setReviewedAppointmentIds((previous) => [
        ...previous,
        String(selectedReviewAppointment._id),
      ]);

      setSelectedReviewAppointment(null);
      setRating(5);
      setComment("");

      showNotification(
        "Thank you! Your review has been submitted.",
        "success"
      );
    } catch (err) {
      showNotification(
        err.response?.data?.message ||
          "Unable to submit your review.",
        "error"
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="patient-page" role="status">
        Loading your appointments...
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="patient-page">
        <p className="patient-error-message" role="alert">
          {error}
        </p>

        <button
          type="button"
          className="patient-primary-btn"
          onClick={fetchAppointments}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="patient-page">
      <div className="patient-page-heading">
        <h1>My Appointments</h1>
        <p>View and manage your appointment requests.</p>
      </div>

      {location.state?.bookingSuccess && (
        <div
          className="patient-booking-success"
          role="status"
        >
          Appointment request submitted successfully!
        </div>
      )}

      <div className="patient-appointments-list">
        {appointments.length > 0 ? (
          appointments.map((appointment) => {
            const status = (
              appointment.status || "pending"
            ).toLowerCase();

            const doctorName =
              appointment.doctor?.user?.name || "Doctor";

            const departmentName =
              appointment.department?.name || "Department";

            const appointmentDate = appointment.appointmentDate
              ? new Date(
                  appointment.appointmentDate
                ).toLocaleDateString("en-PK", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "Not available";

            const hasReviewed = reviewedAppointmentIds.includes(
              String(appointment._id)
            );

            return (
              <div
                className="appointment-card"
                key={appointment._id}
              >
                <div>
                  <h3>{doctorName.startsWith("Dr.") ? doctorName : `Dr. ${doctorName}`}</h3>

                  <p>Department: {departmentName}</p>

                  <p>Date: {appointmentDate}</p>

                  <p>
                    Time: {appointment.timeSlot || "Not available"}
                  </p>

                  <p>
                    Token: {appointment.tokenNumber ?? "Not assigned"}
                  </p>

                  {appointment.reason && (
                    <p>Reason: {appointment.reason}</p>
                  )}
                </div>

                <div className="patient-appointment-actions">
                  <span
                    className={`appointment-status ${status}`}
                    role="status"
                  >
                    {status.charAt(0).toUpperCase() +
                      status.slice(1)}
                  </span>

                  {(status === "pending" ||
                    status === "accepted") && (
                    <button
                      type="button"
                      className="patient-cancel-btn"
                      disabled={cancellingId === appointment._id}
                      onClick={() =>
                        setSelectedAppointmentId(appointment._id)
                      }
                    >
                      Cancel Appointment
                    </button>
                  )}

                  {status === "completed" && (
                    hasReviewed ? (
                      <span className="review-submitted-label">
                        <span aria-hidden="true">★</span>{" "}
                        Review Submitted
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="patient-primary-btn"
                        onClick={() =>
                          openReviewModal(appointment)
                        }
                      >
                        ★ Write a Review
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <p className="patient-empty-message">
            You do not have any appointments yet.
          </p>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(selectedAppointmentId)}
        title="Cancel Appointment"
        message="Are you sure you want to cancel this appointment?"
        confirmText={
          cancellingId ? "Cancelling..." : "Yes, Cancel"
        }
        cancelText="Keep Appointment"
        onConfirm={handleCancel}
        onCancel={() => {
          if (!cancellingId) {
            setSelectedAppointmentId(null);
          }
        }}
      />

      {/* Review Modal */}
      {selectedReviewAppointment && (
        <div className="review-modal-backdrop">
          <div
            className="review-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-modal-title"
          >
            <div className="review-modal-header">
              <div>
                <h2 id="review-modal-title">
                  Write a Review
                </h2>

                <p>
                  {(() => {
                    const name =
                      selectedReviewAppointment.doctor?.user?.name || "Doctor";
                    return name.startsWith("Dr.") ? name : `Dr. ${name}`;
                  })()}
                </p>
              </div>

              <button
                type="button"
                className="review-close-btn"
                onClick={() =>
                  setSelectedReviewAppointment(null)
                }
                disabled={submittingReview}
                aria-label="Close review form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitReview}>
              <div className="review-rating-section">
                <label>Rate your experience</label>

                <div
                  className="review-stars"
                  role="group"
                  aria-label="Choose rating"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={
                        star <= rating
                          ? "review-star active"
                          : "review-star"
                      }
                      onClick={() => setRating(star)}
                      aria-label={`${star} star`}
                      aria-pressed={rating === star}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <p>
                  {rating} out of 5 stars
                </p>
              </div>

              <div className="review-comment-section">
                <label htmlFor="review-comment">
                  Your Feedback (Optional)
                </label>

                <textarea
                  id="review-comment"
                  value={comment}
                  onChange={(e) =>
                    setComment(e.target.value)
                  }
                  placeholder="Share your experience with the doctor..."
                  maxLength={500}
                  rows={5}
                />

                <small>
                  {comment.length}/500 characters
                </small>
              </div>

              <div className="review-modal-actions">
                <button
                  type="button"
                  className="review-cancel-btn"
                  onClick={() =>
                    setSelectedReviewAppointment(null)
                  }
                  disabled={submittingReview}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="patient-primary-btn"
                  disabled={submittingReview}
                >
                  {submittingReview
                    ? "Submitting..."
                    : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyAppointments;
