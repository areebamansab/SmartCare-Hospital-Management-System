
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DoctorCard from "../../components/patient/DoctorCard";
import API from "../../services/api";
import "./PatientPages.css";

function FindDoctors() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [doctorsResponse, departmentsResponse] =
          await Promise.all([
            API.get("/doctors/available"),
            API.get("/departments"),
          ]);

        const doctorsData = Array.isArray(doctorsResponse.data)
          ? doctorsResponse.data
          : [];

        setDepartments(
          Array.isArray(departmentsResponse.data)
            ? departmentsResponse.data
            : []
        );

        // Fetch each doctor's reviews separately.
        // If reviews fail, doctors will still be displayed.
        const doctorsWithReviews = await Promise.all(
          doctorsData.map(async (doctor) => {
            try {
              const reviewResponse = await API.get(
                `/reviews/doctor/${doctor._id}`
              );

              return {
                ...doctor,
                averageRating:
                  reviewResponse.data?.averageRating ?? 0,
                totalReviews:
                  reviewResponse.data?.totalReviews ?? 0,
              };
            } catch (reviewError) {
              console.error(
                `Unable to load reviews for doctor ${doctor._id}`,
                reviewError
              );

              return {
                ...doctor,
                averageRating: 0,
                totalReviews: 0,
              };
            }
          })
        );

        setDoctors(doctorsWithReviews);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load doctors."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Search and department filtering
  const filteredDoctors = doctors.filter((doctor) => {
    const searchText = search.trim().toLowerCase();

    const doctorName = doctor.user?.name || "";
    const specialization = doctor.specialization || "";
    const departmentName = doctor.department?.name || "";

    const matchesSearch =
      doctorName.toLowerCase().includes(searchText) ||
      specialization.toLowerCase().includes(searchText);

    const matchesDepartment =
      department === "All" ||
      departmentName === department;

    return matchesSearch && matchesDepartment;
  });

  // Navigate to booking page
  const handleBook = (doctor) => {
    navigate("/patient/book-appointment", {
      state: { doctor },
    });
  };

  if (loading) {
    return (
      <div className="patient-page" role="status">
        Loading doctors...
      </div>
    );
  }

  return (
    <div className="patient-page">
      <div className="patient-page-heading">
        <h1>Find Doctors</h1>
        <p>
          Search for doctors and choose the right specialist.
        </p>
      </div>

      {error && (
        <p className="patient-empty-message" role="alert">
          {error}
        </p>
      )}

      <div className="patient-search-panel">
        <input
          type="text"
          name="doctorSearch"
          placeholder="Search doctor by name or specialization..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search doctor by name or specialization"
        />

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          aria-label="Filter by department"
        >
          <option value="All">All Departments</option>

          {departments.map((item) => (
            <option key={item._id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      <div className="patient-results-heading">
        <h2>Available Doctors</h2>
        <span>{filteredDoctors.length} doctors found</span>
      </div>

      <div className="patient-doctors-grid">
        {filteredDoctors.length > 0 ? (
          filteredDoctors.map((doctor) => (
            <DoctorCard
              key={doctor._id}
              doctor={doctor}
              onBook={handleBook}
            />
          ))
        ) : (
          <p className="patient-empty-message">
            {error
              ? "Doctors could not be loaded."
              : "No doctors found. Try another search."}
          </p>
        )}
      </div>
    </div>
  );
}

export default FindDoctors;
