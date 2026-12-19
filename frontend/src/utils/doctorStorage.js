const AVAILABILITY_KEY = "smartcare_doctor_availability";
const PROFILE_KEY = "smartcare_doctor_profile";

const defaultAvailability = {
  days: ["Monday", "Wednesday", "Friday"],
  startTime: "09:00",
  endTime: "14:00",
  consultationFee: "2000"
};

const defaultProfile = {
  name: "Dr. Ahmed Khan",
  email: "ahmed@example.com",
  phone: "03001234567",
  specialization: "Cardiologist",
  department: "Cardiology",
  experience: "10",
  qualification: "MBBS, FCPS"
};

export const getAvailability = () => {
  try {
    const saved = localStorage.getItem(AVAILABILITY_KEY);
    return saved ? JSON.parse(saved) : defaultAvailability;
  } catch {
    return defaultAvailability;
  }
};

export const saveAvailability = (availability) => {
  localStorage.setItem(
    AVAILABILITY_KEY,
    JSON.stringify(availability)
  );
};

export const getDoctorProfile = () => {
  try {
    const saved = localStorage.getItem(PROFILE_KEY);
    return saved ? JSON.parse(saved) : defaultProfile;
  } catch {
    return defaultProfile;
  }
};

export const saveDoctorProfile = (profile) => {
  localStorage.setItem(
    PROFILE_KEY,
    JSON.stringify(profile)
  );
};