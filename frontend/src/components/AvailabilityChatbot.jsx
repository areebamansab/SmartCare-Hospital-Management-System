
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import API from "../services/api";
import "./AvailabilityChatbot.css";

function AvailabilityChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [totalDoctors, setTotalDoctors] = useState(0);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");

  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! Welcome to SmartCare. I can help you find doctors, departments and availability timings. Select a suggested question or type your own question."
    }
  ]);

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
  ];

  // Format doctor name
  const formatDoctorName = (name) => {
    if (!name) return "Doctor";

    return name.toLowerCase().startsWith("dr.")
      ? name
      : `Dr. ${name}`;
  };

  // Normalize questions
  const normalize = (value) => {
    return String(value || "")
      .toLowerCase()
      .replace(/[?!.,]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  };

  // Format doctor availability schedule
  const formatSchedule = (doctor) => {
    if (!doctor.schedules || doctor.schedules.length === 0) {
      return "No active availability timings have been added for this doctor yet.";
    }

    return doctor.schedules
      .map(
        (schedule) =>
          `${schedule.dayOfWeek}: ${schedule.startTime} - ${schedule.endTime}`
      )
      .join("\n");
  };

  // Fetch live database information
  useEffect(() => {
    const fetchChatbotData = async () => {
      try {
        const response = await API.get("/availability/chatbot-data");
        const data = response.data;

        setDoctors(data.doctors || []);
        setDepartments(data.departments || []);
        setTotalDoctors(data.totalDoctors || 0);
      } catch (error) {
        console.error("Chatbot data error:", error);

        setMessages((previous) => [
          ...previous,
          {
            sender: "bot",
            text: "Sorry, I could not load doctor information. Please try again later."
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchChatbotData();
  }, []);

  // Generate suggestions for all active doctors and departments
  const quickQuestions = useMemo(() => {
    const questions = [
      "How many doctors are available?",
      "Show all doctors",
      "Show all departments",
      "How many departments are available?"
    ];

    departments.forEach((department) => {
      questions.push(
        `Is ${department.name} department available?`,
        `How many doctors are in ${department.name}?`,
        `Show doctors in ${department.name}`
      );
    });

    doctors.forEach((doctor) => {
      const name = formatDoctorName(doctor.name);

      questions.push(
        `Is ${name} available?`,
        `Show details of ${name}`,
        `What are ${name}'s timings?`,
        `Which days does ${name} work?`
      );
    });

    return [...new Set(questions)];
  }, [doctors, departments]);

  // Add message to chat
  const addMessage = (sender, text) => {
    setMessages((previous) => [
      ...previous,
      { sender, text }
    ]);
  };

  // Generate chatbot answers
  const getAnswer = (question) => {
    const text = normalize(question);

    if (!text) {
      return "Please type a question about doctors, departments or timings.";
    }

    if (loading) {
      return "Please wait while I load the latest database information.";
    }

    // Total doctor count
    if (
      text.includes("how many doctors") ||
      text.includes("total doctors") ||
      text.includes("number of doctors") ||
      text.includes("doctors available")
    ) {
      return `There are ${totalDoctors} active doctor(s) in the SmartCare database.`;
    }

    // Total department count
    if (
      text.includes("how many departments") ||
      text.includes("total departments") ||
      text.includes("number of departments")
    ) {
      return `There are ${departments.length} active department(s) in SmartCare.`;
    }

    // Show all departments
    if (
      text.includes("all departments") ||
      text.includes("which departments") ||
      text.includes("available departments") ||
      text.includes("list departments")
    ) {
      if (departments.length === 0) {
        return "No active departments are currently available.";
      }

      return (
        "Our active departments are:\n\n" +
        departments
          .map(
            (department) =>
              `${department.icon || "🩺"} ${department.name} — ${
                department.doctorCount ??
                doctors.filter(
                  (doctor) =>
                    String(doctor.department?._id) ===
                    String(department._id)
                ).length
              } doctor(s)`
          )
          .join("\n")
      );
    }

    // Show all doctors
    if (
      text.includes("show all doctors") ||
      text.includes("list all doctors") ||
      text.includes("all doctors") ||
      text.includes("doctor names")
    ) {
      if (doctors.length === 0) {
        return "No active doctors are currently available.";
      }

      return (
        "Here are the active doctors:\n\n" +
        doctors
          .map(
            (doctor) =>
              `• ${formatDoctorName(doctor.name)}\nSpecialization: ${
                doctor.specialization || "Not specified"
              }\nDepartment: ${
                doctor.department?.name || "Not specified"
              }`
          )
          .join("\n\n")
      );
    }

    // Find matching doctor
    const matchedDoctor = doctors.find((doctor) => {
      const name = normalize(doctor.name);
      const withoutTitle = name.replace(/^dr\.?\s*/, "");

      return (
        text.includes(name) ||
        (withoutTitle && text.includes(withoutTitle))
      );
    });

    // Find matching department
    const matchedDepartment = departments.find((department) =>
      text.includes(normalize(department.name))
    );

    // Department-specific questions
    if (matchedDepartment) {
      const departmentDoctors = doctors.filter(
        (doctor) =>
          String(doctor.department?._id) ===
          String(matchedDepartment._id)
      );

      if (
        text.includes("how many") ||
        text.includes("number of") ||
        text.includes("count")
      ) {
        return `There are ${departmentDoctors.length} active doctor(s) in ${matchedDepartment.name} department.`;
      }

      if (
        text.includes("timing") ||
        text.includes("schedule") ||
        text.includes("availability") ||
        text.includes("available")
      ) {
        if (departmentDoctors.length === 0) {
          return `The ${matchedDepartment.name} department is available, but currently no active doctors are registered in this department.`;
        }

        return (
          `Doctor availability in ${matchedDepartment.name}:\n\n` +
          departmentDoctors
            .map(
              (doctor) =>
                `${formatDoctorName(doctor.name)}\n${formatSchedule(doctor)}`
            )
            .join("\n\n")
        );
      }

      if (departmentDoctors.length === 0) {
        return `The ${matchedDepartment.name} department is available, but currently no active doctors are registered in it.`;
      }

      return (
        `Doctors in ${matchedDepartment.name}:\n\n` +
        departmentDoctors
          .map(
            (doctor) =>
              `• ${formatDoctorName(doctor.name)}\nSpecialization: ${
                doctor.specialization || "Not specified"
              }`
          )
          .join("\n\n")
      );
    }

    // Doctor-specific questions
    if (matchedDoctor) {
      const asksForTiming =
        text.includes("timing") ||
        text.includes("time") ||
        text.includes("schedule") ||
        text.includes("availability") ||
        text.includes("available") ||
        text.includes("work") ||
        days.some((day) => text.includes(day.toLowerCase()));

      if (asksForTiming) {
        let answer =
          `${formatDoctorName(matchedDoctor.name)}\n` +
          `Department: ${matchedDoctor.department?.name || "Not specified"}\n` +
          `Specialization: ${
            matchedDoctor.specialization || "Not specified"
          }\n\n`;

        const requestedDay = days.find((day) =>
          text.includes(day.toLowerCase())
        );

        if (requestedDay) {
          const daySchedule = (matchedDoctor.schedules || []).filter(
            (schedule) => schedule.dayOfWeek === requestedDay
          );

          if (daySchedule.length === 0) {
            answer += `No active availability schedule is listed for ${requestedDay}.`;
          } else {
            answer +=
              `${requestedDay} timings:\n` +
              daySchedule
                .map(
                  (schedule) =>
                    `${schedule.startTime} - ${schedule.endTime}`
                )
                .join("\n");
          }

          return answer;
        }

        answer += `Availability:\n${formatSchedule(matchedDoctor)}`;
        return answer;
      }

      return (
        `Doctor found!\n\n` +
        `Name: ${formatDoctorName(matchedDoctor.name)}\n` +
        `Specialization: ${
          matchedDoctor.specialization || "Not specified"
        }\n` +
        `Department: ${matchedDoctor.department?.name || "Not specified"}\n` +
        `Qualification: ${
          matchedDoctor.qualification || "Not specified"
        }\n` +
        `Experience: ${
          matchedDoctor.experienceYears ?? "Not specified"
        } year(s)`
      );
    }

    // Detect unknown doctor
    if (
      text.includes("dr.") ||
      text.includes("doctor named") ||
      text.includes("doctor name") ||
      text.includes("is doctor") ||
      text.includes("is dr")
    ) {
      return "Sorry! This doctor is not available in our active SmartCare database. Please check the doctor's name or explore our available doctors.";
    }

    // Detect unknown department
    const departmentQuestion =
      text.includes("department") ||
      text.includes("doctors in ") ||
      text.includes("doctor in ") ||
      text.includes("in department");

    if (departmentQuestion) {
      return "Sorry! This department is not available in our active SmartCare database. Please check our available department list.";
    }

    // General timing question
    if (
      text.includes("timing") ||
      text.includes("schedule") ||
      text.includes("availability")
    ) {
      return "Please mention a doctor's name or department so I can find the correct availability timings.";
    }

    // Unsupported questions
    return "I can only answer questions about SmartCare doctors, departments, doctor details, doctor counts and availability timings. Please ask a related question.";
  };

  // Send question
  const sendQuestion = (question) => {
    const userQuestion = question.trim();

    if (!userQuestion) return;

    addMessage("user", userQuestion);
    setInput("");

    const answer = getAnswer(userQuestion);
    addMessage("bot", answer);
  };

  // Handle input form
  const handleSubmit = (event) => {
    event.preventDefault();
    sendQuestion(input);
  };

  return createPortal(
    <div className="availability-chatbot">

      {/* Chatbot window */}
      {isOpen && (
        <div className="chatbot-window">

          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-header-icon">
                <span>🤖</span>
              </div>

              <div>
                <h3>SmartCare Assistant</h3>
                <span>Doctor & Department Support</span>
              </div>
            </div>

            <button
              type="button"
              className="chatbot-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div className="chatbot-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`chatbot-message-row ${
                  message.sender === "user"
                    ? "user-message-row"
                    : "bot-message-row"
                }`}
              >
                <div
                  className={`chatbot-message ${
                    message.sender === "user"
                      ? "user-message"
                      : "bot-message"
                  }`}
                  style={{ whiteSpace: "pre-line" }}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chatbot-loading">
                Loading doctor information...
              </div>
            )}
          </div>

          {/* Suggested Questions */}
          <div className="chatbot-quick-questions">
            <p>Suggested questions</p>

            <div className="quick-question-list">
              {quickQuestions.map((question, index) => (
                <button
                  type="button"
                  key={index}
                  onClick={() => sendQuestion(question)}
                  disabled={loading}
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form
            className="chatbot-input-area"
            onSubmit={handleSubmit}
          >
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about doctors or timings..."
              aria-label="Ask SmartCare Assistant"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
            >
              Send
            </button>
          </form>

          <div className="chatbot-footer-note">
            SmartCare database information only
          </div>

        </div>
      )}

      {/* Floating Animated Robot Button */}
      {!isOpen && (
        <button
          type="button"
          className="chatbot-robot-button"
          onClick={() => setIsOpen(true)}
          aria-label="Open SmartCare chatbot"
        >
          <span className="robot-tooltip">
            Ask SmartCare!
          </span>

          <span className="robot-icon">
            <svg
              viewBox="0 0 64 64"
              className="animated-robot"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Antenna */}
              <path
                d="M32 8V15"
                stroke="#5EEAD4"
                strokeWidth="3"
                strokeLinecap="round"
              />

              <circle
                className="robot-antenna-light"
                cx="32"
                cy="6"
                r="4"
                fill="#5EEAD4"
              />

              {/* Robot Head */}
              <rect
                x="9"
                y="17"
                width="46"
                height="37"
                rx="13"
                fill="url(#robotGradient)"
                stroke="#5EEAD4"
                strokeWidth="2"
              />

              {/* Ears */}
              <rect
                x="4"
                y="29"
                width="6"
                height="13"
                rx="3"
                fill="#0D9488"
              />

              <rect
                x="54"
                y="29"
                width="6"
                height="13"
                rx="3"
                fill="#0D9488"
              />

              {/* Eyes */}
              <g className="robot-eyes">
                <circle cx="22" cy="33" r="4" fill="#5EEAD4" />
                <circle cx="42" cy="33" r="4" fill="#5EEAD4" />
              </g>

              {/* Smile */}
              <path
                d="M24 44 Q32 51 40 44"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Gradient */}
              <defs>
                <linearGradient
                  id="robotGradient"
                  x1="9"
                  y1="17"
                  x2="55"
                  y2="54"
                >
                  <stop stopColor="#1B3453" />
                  <stop offset="1" stopColor="#075E63" />
                </linearGradient>
              </defs>
            </svg>
          </span>

          <span className="robot-message-icon">
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
            </svg>
          </span>
        </button>
      )}

    </div>,
    document.body
  );
}

export default AvailabilityChatbot;
