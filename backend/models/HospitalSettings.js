const mongoose = require("mongoose");

const hospitalSettingsSchema = new mongoose.Schema(
  {
    hospitalName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    emergencyNumber: {
      type: String,
      trim: true,
    },

    openingHours: {
      type: String,
      trim: true,
    },

    address: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

const HospitalSettings = mongoose.model(
  "HospitalSettings",
  hospitalSettingsSchema
);

module.exports = HospitalSettings;