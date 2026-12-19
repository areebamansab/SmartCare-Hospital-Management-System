import {
  initialDoctors,
  initialPatients,
  initialDepartments
} from "../data/adminData";

const DOCTORS_KEY = "smartcare_admin_doctors";
const PATIENTS_KEY = "smartcare_admin_patients";
const DEPARTMENTS_KEY = "smartcare_admin_departments";

const getStoredData = (key, initialData) => {
  try {
    const savedData = localStorage.getItem(key);

    if (savedData) {
      return JSON.parse(savedData);
    }

    localStorage.setItem(key, JSON.stringify(initialData));
    return initialData;
  } catch {
    return initialData;
  }
};

export const getAdminDoctors = () =>
  getStoredData(DOCTORS_KEY, initialDoctors);

export const saveAdminDoctors = (doctors) => {
  localStorage.setItem(DOCTORS_KEY, JSON.stringify(doctors));
};

export const getAdminPatients = () =>
  getStoredData(PATIENTS_KEY, initialPatients);

export const saveAdminPatients = (patients) => {
  localStorage.setItem(PATIENTS_KEY, JSON.stringify(patients));
};

export const getAdminDepartments = () =>
  getStoredData(DEPARTMENTS_KEY, initialDepartments);

export const saveAdminDepartments = (departments) => {
  localStorage.setItem(
    DEPARTMENTS_KEY,
    JSON.stringify(departments)
  );
};