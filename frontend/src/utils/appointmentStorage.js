import { appointments } from "../data/patientData";

const STORAGE_KEY = "smartcare_patient_appointments";

export const getAppointments = () => {
  const savedAppointments = localStorage.getItem(STORAGE_KEY);

  if (savedAppointments) {
    try {
      return JSON.parse(savedAppointments);
    } catch {
      return appointments;
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
  return appointments;
};

export const saveAppointments = (updatedAppointments) => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedAppointments)
  );
};