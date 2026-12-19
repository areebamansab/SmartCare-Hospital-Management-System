
const Availability = require("../models/Availability");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

// Convert 12-hour or 24-hour time into minutes
const convertTimeToMinutes = (time) => {
  if (typeof time !== "string") return null;

  const cleanTime = time.trim();

  const time24 = cleanTime.match(/^(\d{1,2}):(\d{2})$/);

  if (time24) {
    const hours = Number(time24[1]);
    const minutes = Number(time24[2]);

    if (hours > 23 || minutes > 59) return null;

    return hours * 60 + minutes;
  }

  const time12 = cleanTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (time12) {
    let hours = Number(time12[1]);
    const minutes = Number(time12[2]);
    const period = time12[3].toUpperCase();

    if (hours < 1 || hours > 12 || minutes > 59) return null;

    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

    return hours * 60 + minutes;
  }

  return null;
};

// Get start and end of a date
const getDayRange = (date) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  return { startOfDay, endOfDay };
};

// Recalculate accepted appointment tokens according to appointment time
const renumberDoctorQueue = async (doctorId, appointmentDate) => {
  const { startOfDay, endOfDay } = getDayRange(appointmentDate);

  const appointments = await Appointment.find({
    doctor: doctorId,
    appointmentDate: {
      $gte: startOfDay,
      $lte: endOfDay,
    },
    status: "accepted",
  });

  appointments.sort((a, b) => {
    const timeA = convertTimeToMinutes(a.timeSlot) ?? Infinity;
    const timeB = convertTimeToMinutes(b.timeSlot) ?? Infinity;

    if (timeA !== timeB) return timeA - timeB;

    return new Date(a.createdAt) - new Date(b.createdAt);
  });

  if (appointments.length === 0) return;

  const operations = appointments.map((appointment, index) => ({
    updateOne: {
      filter: { _id: appointment._id },
      update: { $set: { tokenNumber: index + 1 } },
    },
  }));

  await Appointment.bulkWrite(operations);
};

// Book appointment (Patient)
const bookAppointment = async (req, res) => {
  try {
    const { doctor, appointmentDate, timeSlot, reason } = req.body;

    if (!doctor || !appointmentDate || !timeSlot) {
      return res.status(400).json({
        message: "Doctor, appointment date and time slot are required.",
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
      return res.status(400).json({
        message: "Date must be in YYYY-MM-DD format.",
      });
    }

    const [year, month, day] = appointmentDate.split("-").map(Number);
    const selectedDate = new Date(year, month - 1, day);

    if (
      selectedDate.getFullYear() !== year ||
      selectedDate.getMonth() !== month - 1 ||
      selectedDate.getDate() !== day
    ) {
      return res.status(400).json({
        message: "Invalid appointment date.",
      });
    }

    const cleanTimeSlot = timeSlot.trim();
    const requestedMinutes = convertTimeToMinutes(cleanTimeSlot);

    if (requestedMinutes === null) {
      return res.status(400).json({
        message: "Invalid time format. Use 09:00 AM format.",
      });
    }

    const appointmentDateTime = new Date(selectedDate);

    appointmentDateTime.setHours(
      Math.floor(requestedMinutes / 60),
      requestedMinutes % 60,
      0,
      0
    );

    if (appointmentDateTime <= new Date()) {
      return res.status(400).json({
        message: "Please select a future appointment date and time.",
      });
    }

    // Check doctor availability
    const selectedDoctor = await Doctor.findOne({
      _id: doctor,
      isAvailable: true,
    }).populate("user", "isActive");

    if (!selectedDoctor || !selectedDoctor.user?.isActive) {
      return res.status(404).json({
        message: "Doctor is not available.",
      });
    }

    const dayOfWeek = selectedDate.toLocaleDateString("en-US", {
      weekday: "long",
    });

    const schedule = await Availability.findOne({
      doctor: selectedDoctor._id,
      dayOfWeek,
      isActive: true,
    });

    if (!schedule) {
      return res.status(400).json({
        message: `Doctor has no active schedule for ${dayOfWeek}.`,
      });
    }

    const startMinutes = convertTimeToMinutes(schedule.startTime);
    const endMinutes = convertTimeToMinutes(schedule.endTime);

    if (
      startMinutes === null ||
      endMinutes === null ||
      startMinutes >= endMinutes
    ) {
      return res.status(400).json({
        message: "Doctor's schedule has invalid timings.",
      });
    }

    const duration = Number(schedule.slotDuration);

    if (!Number.isInteger(duration) || duration <= 0) {
      return res.status(400).json({
        message: "Doctor's slot duration is invalid.",
      });
    }

    if (
      requestedMinutes < startMinutes ||
      requestedMinutes + duration > endMinutes
    ) {
      return res.status(400).json({
        message: "Selected time is outside doctor's available hours.",
      });
    }

    if ((requestedMinutes - startMinutes) % duration !== 0) {
      return res.status(400).json({
        message: `Please select a valid ${duration}-minute appointment slot.`,
      });
    }

    const { startOfDay, endOfDay } = getDayRange(selectedDate);

    // Prevent same patient from booking the same doctor twice on one day
    const existingPatientAppointment = await Appointment.findOne({
      patient: req.user._id,
      doctor: selectedDoctor._id,
      appointmentDate: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: {
        $in: ["pending", "accepted"],
      },
    });

    if (existingPatientAppointment) {
      return res.status(409).json({
        message:
          "You already have an appointment with this doctor on this date. Please choose another date.",
      });
    }

    // Prevent booking an already occupied time slot
    const existingSlot = await Appointment.findOne({
      doctor: selectedDoctor._id,
      appointmentDate: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      timeSlot: cleanTimeSlot,
      status: {
        $in: ["pending", "accepted"],
      },
    });

    if (existingSlot) {
      return res.status(409).json({
        message: "This appointment slot is already booked.",
      });
    }

    // Token is assigned only after doctor accepts
    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: selectedDoctor._id,
      department: selectedDoctor.department,
      appointmentDate: selectedDate,
      timeSlot: cleanTimeSlot,
      reason: reason || "",
      status: "pending",
      tokenNumber: null,
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate("patient", "name email phone")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "name email phone",
        },
      })
      .populate("department", "name");

    return res.status(201).json({
      message: "Appointment booked successfully!",
      appointment: populatedAppointment,
    });
  } catch (error) {
    console.error("Book Appointment Error:", error);

    return res.status(500).json({
      message: "Failed to book appointment.",
    });
  }
};

// Get patient's appointments
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patient: req.user._id,
    })
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "name email phone",
        },
      })
      .populate("department", "name")
      .sort({ appointmentDate: -1 });

    return res.status(200).json(appointments);
  } catch (error) {
    console.error("Get My Appointments Error:", error);

    return res.status(500).json({
      message: "Failed to fetch your appointments.",
    });
  }
};

// Get doctor's appointments
const getDoctorAppointments = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found.",
      });
    }

    const appointments = await Appointment.find({
      doctor: doctor._id,
    })
      .populate("patient", "name email phone")
      .populate("department", "name")
      .sort({ appointmentDate: 1 });

    return res.status(200).json(appointments);
  } catch (error) {
    console.error("Get Doctor Appointments Error:", error);

    return res.status(500).json({
      message: "Failed to fetch doctor appointments.",
    });
  }
};

// Get all appointments (Admin)
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("patient", "name email phone")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "name email phone",
        },
      })
      .populate("department", "name")
      .sort({ appointmentDate: -1 });

    return res.status(200).json(appointments);
  } catch (error) {
    console.error("Get All Appointments Error:", error);

    return res.status(500).json({
      message: "Failed to fetch all appointments.",
    });
  }
};

// Update appointment status (Doctor)
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["accepted", "rejected", "completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid appointment status.",
      });
    }

    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found.",
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      doctor: doctor._id,
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    const isAcceptedWithoutToken =
      appointment.status === "accepted" &&
      appointment.tokenNumber == null &&
      status === "accepted";

    if (
      appointment.status !== "pending" &&
      !isAcceptedWithoutToken &&
      status !== "completed"
    ) {
      return res.status(400).json({
        message: "This appointment cannot be updated.",
      });
    }

    if (
      status === "completed" &&
      appointment.status !== "accepted"
    ) {
      return res.status(400).json({
        message: "Only accepted appointments can be completed.",
      });
    }

    const previousStatus = appointment.status;

    appointment.status = status;

    if (status === "rejected") {
      appointment.tokenNumber = null;
    }

    await appointment.save();

    // Recalculate tokens when an appointment is accepted
    // or when an accepted appointment is completed.
    if (
      status === "accepted" ||
      (previousStatus === "accepted" && status === "completed")
    ) {
      await renumberDoctorQueue(
        doctor._id,
        appointment.appointmentDate
      );
    }

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate("patient", "name email phone")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "name email phone",
        },
      })
      .populate("department", "name");

    return res.status(200).json({
      message: "Appointment status updated successfully!",
      appointment: populatedAppointment,
    });
  } catch (error) {
    console.error("Update appointment status error:", error);

    return res.status(500).json({
      message: "Failed to update appointment status.",
    });
  }
};

// Cancel appointment (Patient)
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.user._id,
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    if (!["pending", "accepted"].includes(appointment.status)) {
      return res.status(400).json({
        message: "This appointment cannot be cancelled.",
      });
    }

    const wasAccepted = appointment.status === "accepted";

    const doctorId = appointment.doctor;
    const appointmentDate = appointment.appointmentDate;

    appointment.status = "cancelled";
    appointment.tokenNumber = null;

    await appointment.save();

    // Renumber remaining accepted appointments after cancellation
    if (wasAccepted) {
      await renumberDoctorQueue(doctorId, appointmentDate);
    }

    return res.status(200).json({
      message: "Appointment cancelled successfully!",
    });
  } catch (error) {
    console.error("Cancel Appointment Error:", error);

    return res.status(500).json({
      message: "Failed to cancel appointment.",
    });
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  getDoctorAppointments,
  getAllAppointments,
  updateAppointmentStatus,
  cancelAppointment,
};
