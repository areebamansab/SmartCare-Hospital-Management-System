
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const availabilityRoutes = require("./routes/availabilityRoutes");
const patientRoutes = require("./routes/patientRoutes");
const queueRoutes = require("./routes/queueRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const pdfRoutes = require("./routes/pdfRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const doctorDashboardRoutes = require("./routes/doctorDashboardRoutes");
const patientDashboardRoutes = require("./routes/patientDashboardRoutes");
const hospitalSettingsRoutes = require("./routes/hospitalSettingsRoutes");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/queue", queueRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/pdf", pdfRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/doctor-dashboard", doctorDashboardRoutes);
app.use("/api/patient-dashboard", patientDashboardRoutes);
app.use("/api/hospital-settings", hospitalSettingsRoutes);

// Frontend production build folder
const frontendPath = path.join(__dirname, "../frontend/dist");

// Serve React frontend
app.use(express.static(frontendPath));

// React Router fallback
app.use((req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({
      message: "API route not found",
    });
  }

  if (req.method !== "GET") {
    return next();
  }

  res.sendFile(
    path.join(frontendPath, "index.html"),
    (error) => {
      if (error) {
        next(error);
      }
    }
  );
});

// Start Server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`SmartCare running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
