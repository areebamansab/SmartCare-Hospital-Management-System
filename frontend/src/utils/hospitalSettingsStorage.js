
const STORAGE_KEY = "smartcare_hospital_settings";

const defaultSettings = {
  hospitalName: "SmartCare Hospital",
  email: "info@smartcare.com",
  phone: "0511234567",
  address: "Islamabad, Pakistan",
  emergencyNumber: "1122",
  openingHours: "24 Hours",
};

export const getHospitalSettings = () => {
  const savedSettings = localStorage.getItem(STORAGE_KEY);

  if (savedSettings) {
    try {
      return {
        ...defaultSettings,
        ...JSON.parse(savedSettings),
      };
    } catch {
      return defaultSettings;
    }
  }

  return defaultSettings;
};

export const saveHospitalSettings = (settings) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
};
