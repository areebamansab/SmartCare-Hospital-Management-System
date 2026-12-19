
const PDFDocument = require("pdfkit");
const Appointment = require("../models/Appointment");

const generateAppointmentPDF = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.user._id,
    })
      .populate("patient", "name email phone")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "name",
        },
      })
      .populate("department", "name");

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    // PDF is only available for accepted appointments
    // with an assigned queue token.
    if (
      appointment.status !== "accepted" ||
      !appointment.tokenNumber
    ) {
      return res.status(400).json({
        message:
          "PDF is available only for accepted appointments with an active token.",
      });
    }

    // SMARTCARE THEME
    const colors = {
      navy: "#101D35",
      navyDark: "#0B1425",
      teal: "#075E63",
      accent: "#0D9488",
      mint: "#D8F3EF",
      white: "#FFFFFF",
      heading: "#172B43",
      text: "#405367",
      muted: "#718096",
      border: "#DCE7EB",
      background: "#F5F9FA",
      success: "#087F78",
    };

    const doc = new PDFDocument({
      size: "A4",
      margin: 0,
      bufferPages: true,
      info: {
        Title: "SmartCare Appointment Confirmation",
        Author: "SmartCare Hospital",
        Subject: "Appointment and Queue Token",
      },
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=SmartCare-Appointment-${appointment._id}.pdf`
    );

    doc.pipe(res);

    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const margin = 42;
    const contentWidth = pageWidth - margin * 2;

    // ==============================
    // PAGE BACKGROUND
    // ==============================

    doc
      .rect(0, 0, pageWidth, pageHeight)
      .fill(colors.background);

    // ==============================
    // HEADER
    // ==============================

    doc
      .roundedRect(0, 0, pageWidth, 158, 0)
      .fill(colors.navy);

    // Decorative teal line
    doc
      .rect(0, 153, pageWidth, 5)
      .fill(colors.accent);

    // Logo-style icon
    doc
      .roundedRect(margin, 31, 43, 43, 11)
      .fill(colors.teal);

    doc
      .font("Helvetica-Bold")
      .fontSize(25)
      .fillColor(colors.white)
      .text("+", margin, 37, {
        width: 43,
        align: "center",
      });

    // Hospital name
    doc
      .font("Helvetica-Bold")
      .fontSize(23)
      .fillColor(colors.white)
      .text("SMARTCARE", 96, 34);

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#AFC9D4")
      .text("HOSPITAL MANAGEMENT SYSTEM", 97, 62);

    // Document title
    doc
      .font("Helvetica-Bold")
      .fontSize(18)
      .fillColor(colors.white)
      .text("APPOINTMENT CONFIRMATION", margin, 100, {
        width: contentWidth,
        align: "center",
      });

    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#C5D7E0")
      .text("Your appointment details and queue token", margin, 126, {
        width: contentWidth,
        align: "center",
      });

    // ==============================
    // TOKEN CARD
    // ==============================

    const tokenY = 180;
    const tokenHeight = 125;

    doc
      .roundedRect(margin, tokenY, contentWidth, tokenHeight, 14)
      .fill(colors.teal);

    // Token label
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#BCEFE7")
      .text("YOUR QUEUE TOKEN NUMBER", margin + 20, tokenY + 17, {
        width: contentWidth - 40,
        align: "center",
        characterSpacing: 1.5,
      });

    // Token number
    doc
      .font("Helvetica-Bold")
      .fontSize(38)
      .fillColor(colors.white)
      .text(String(appointment.tokenNumber), margin + 20, tokenY + 38, {
        width: contentWidth - 40,
        align: "center",
      });

    // Confirmed badge
    const badgeWidth = 112;
    const badgeX = (pageWidth - badgeWidth) / 2;

    doc
      .roundedRect(badgeX, tokenY + 91, badgeWidth, 23, 11)
      .fill(colors.mint);

    doc
      .font("Helvetica-Bold")
      .fontSize(9)
      .fillColor(colors.teal)
      .text("✓ CONFIRMED", badgeX, tokenY + 98, {
        width: badgeWidth,
        align: "center",
      });

    // ==============================
    // HELPER: SECTION HEADING
    // ==============================

    const drawSectionHeading = (title, y) => {
      doc
        .font("Helvetica-Bold")
        .fontSize(13)
        .fillColor(colors.navy)
        .text(title, margin, y);

      doc
        .moveTo(margin, y + 23)
        .lineTo(pageWidth - margin, y + 23)
        .lineWidth(1)
        .strokeColor(colors.border)
        .stroke();

      return y + 34;
    };

    // ==============================
    // HELPER: DETAIL ROW
    // ==============================

    const drawDetailRow = (label, value, y, options = {}) => {
      const labelWidth = options.labelWidth || 125;
      const valueWidth = contentWidth - labelWidth - 15;

      const safeValue =
        value !== undefined && value !== null && value !== ""
          ? String(value)
          : "N/A";

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor(colors.muted)
        .text(label, margin + 12, y, {
          width: labelWidth,
        });

      doc
        .font("Helvetica-Bold")
        .fontSize(9.5)
        .fillColor(colors.heading)
        .text(safeValue, margin + labelWidth + 12, y, {
          width: valueWidth,
          lineGap: 2,
        });

      const valueHeight = doc.heightOfString(safeValue, {
        width: valueWidth,
        font: "Helvetica-Bold",
        fontSize: 9.5,
        lineGap: 2,
      });

      const rowHeight = Math.max(27, valueHeight + 12);

      doc
        .moveTo(margin + 10, y + rowHeight - 5)
        .lineTo(pageWidth - margin - 10, y + rowHeight - 5)
        .lineWidth(0.5)
        .strokeColor("#E8EEF1")
        .stroke();

      return y + rowHeight;
    };

    // ==============================
    // PATIENT INFORMATION
    // ==============================

    let y = 335;

    y = drawSectionHeading("PATIENT INFORMATION", y);

    y = drawDetailRow(
      "Patient Name",
      appointment.patient?.name,
      y
    );

    y = drawDetailRow(
      "Email Address",
      appointment.patient?.email,
      y
    );

    y = drawDetailRow(
      "Phone Number",
      appointment.patient?.phone,
      y
    );

    // ==============================
    // APPOINTMENT INFORMATION
    // ==============================

    y += 12;

    y = drawSectionHeading("APPOINTMENT INFORMATION", y);

    const doctorName =
      appointment.doctor?.user?.name || "N/A";

    const specialization =
      appointment.doctor?.specialization || "N/A";

    const department =
      appointment.department?.name || "N/A";

    const appointmentDate = appointment.appointmentDate
      ? new Date(appointment.appointmentDate).toLocaleDateString(
          "en-PK",
          {
            day: "2-digit",
            month: "long",
            year: "numeric",
          }
        )
      : "N/A";

    y = drawDetailRow("Doctor Name", doctorName, y);

    y = drawDetailRow(
      "Specialization",
      specialization,
      y
    );

    y = drawDetailRow(
      "Department",
      department,
      y
    );

    y = drawDetailRow(
      "Appointment Date",
      appointmentDate,
      y
    );

    y = drawDetailRow(
      "Appointment Time",
      appointment.timeSlot,
      y
    );

    y = drawDetailRow(
      "Appointment ID",
      appointment._id,
      y
    );

    y = drawDetailRow(
      "Appointment Status",
      "CONFIRMED",
      y
    );

    // ==============================
    // FOOTER
    // ==============================

    const footerY = Math.max(y + 22, 755);

    doc
      .roundedRect(margin, footerY, contentWidth, 58, 10)
      .fill("#E4F3F1");

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor(colors.teal)
      .text(
        "Thank you for choosing SmartCare!",
        margin + 12,
        footerY + 11,
        {
          width: contentWidth - 24,
          align: "center",
        }
      );

    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor(colors.text)
      .text(
        "Please arrive on time and keep this token available during your hospital visit.",
        margin + 12,
        footerY + 29,
        {
          width: contentWidth - 24,
          align: "center",
        }
      );

    // Bottom branding
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor(colors.muted)
      .text(
        "SMARTCARE HOSPITAL MANAGEMENT SYSTEM",
        margin,
        820,
        {
          width: contentWidth,
          align: "center",
        }
      );

    doc.end();
  } catch (error) {
    console.error("Appointment PDF Error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        message: "Failed to generate appointment PDF.",
      });
    } else {
      res.end();
    }
  }
};

module.exports = {
  generateAppointmentPDF,
};
