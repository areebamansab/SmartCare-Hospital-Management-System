
import "./DoctorCard.css";

function DoctorCard({ doctor = {}, onBook }) {
  const doctorName = doctor.user?.name || "Doctor";
  const isAvailable = Boolean(doctor.isAvailable);

  const averageRating = Number(doctor.averageRating) || 0;
  const totalReviews = Number(doctor.totalReviews) || 0;

  return (
    <div className="doctor-card">
      <div className="doctor-avatar" aria-hidden="true">
        {doctorName.charAt(0).toUpperCase()}
      </div>

      <div className="doctor-info">
        <h3>{doctorName}</h3>

        <p className="doctor-specialization">
          {doctor.specialization || "Not specified"}
        </p>

        <p>
          Department: {doctor.department?.name || "N/A"}
        </p>

        <p>
          Experience: {doctor.experienceYears ?? 0} years
        </p>

        <p>
          Availability: {isAvailable ? "Available" : "Not Available"}
        </p>

        {/* Doctor Rating */}
        <div className="doctor-rating">
          {totalReviews > 0 ? (
            <>
              <div
                className="doctor-rating-stars"
                aria-label={`${averageRating} out of 5 stars`}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={
                      star <= Math.round(averageRating)
                        ? "doctor-star active"
                        : "doctor-star"
                    }
                  >
                    ★
                  </span>
                ))}
              </div>

              <span className="doctor-rating-number">
                {averageRating.toFixed(1)}
              </span>

              <span className="doctor-review-count">
                ({totalReviews}{" "}
                {totalReviews === 1 ? "review" : "reviews"})
              </span>
            </>
          ) : (
            <span className="doctor-no-reviews">
              No reviews yet
            </span>
          )}
        </div>

        <div className="doctor-card-bottom">
          <span>
            Rs. {doctor.consultationFee ?? 0}
          </span>
        </div>

        <button
          className="patient-primary-btn"
          type="button"
          disabled={!isAvailable || !onBook}
          onClick={() => onBook?.(doctor)}
        >
          {isAvailable ? "Book Appointment" : "Unavailable"}
        </button>
      </div>
    </div>
  );
}

export default DoctorCard;
