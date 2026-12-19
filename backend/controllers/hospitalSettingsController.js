const HospitalSettings = require("../models/HospitalSettings");

// Get hospital settings
const getHospitalSettings = async (req, res) => {
  try {
    let settings = await HospitalSettings.findOne();

    // Create default settings if none exist
    if (!settings) {
      settings = await HospitalSettings.create({
        hospitalName: "SmartCare Hospital",
        email: "",
        phone: "",
        emergencyNumber: "",
        openingHours: "",
        address: "",
      });
    }

    res.status(200).json(settings);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch hospital settings.",
    });
  }
};

// Update hospital settings
const updateHospitalSettings = async (req, res) => {
  try {
    const {
      hospitalName,
      email,
      phone,
      emergencyNumber,
      openingHours,
      address,
    } = req.body;

    if (!hospitalName || !hospitalName.trim()) {
      return res.status(400).json({
        message: "Hospital name is required.",
      });
    }

    let settings = await HospitalSettings.findOne();

    if (!settings) {
      settings = new HospitalSettings();
    }

    settings.hospitalName = hospitalName;
    settings.email = email || "";
    settings.phone = phone || "";
    settings.emergencyNumber = emergencyNumber || "";
    settings.openingHours = openingHours || "";
    settings.address = address || "";

    await settings.save();

    res.status(200).json({
      message: "Hospital settings updated successfully!",
      settings,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update hospital settings.",
    });
  }
};

module.exports = {
  getHospitalSettings,
  updateHospitalSettings,
};