
const dotenv = require("dotenv");
dotenv.config();

const connectDB = require("./config/db");
const User = require("./models/User");

const createAdmin = async () => {
  try {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      throw new Error("Admin email or password is missing in .env");
    }

    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();

    const existingAdmin = await User.findOne({
      email: adminEmail,
      role: "admin",
    });

    if (existingAdmin) {
      console.log("Admin account already exists.");
      console.log("Admin Email:", existingAdmin.email);
      console.log("Admin can set Recovery Code after login.");

      process.exit(0);
    }

    const admin = await User.create({
      name: "SmartCare Admin",
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD,
      role: "admin",
    });

    console.log("Admin account created successfully!");
    console.log("Admin Email:", admin.email);
    console.log("Next step: Login and set your private Recovery Code.");

    process.exit(0);
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exit(1);
  }
};

createAdmin();
