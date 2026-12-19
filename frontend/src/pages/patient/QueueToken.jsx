
import { useEffect, useState } from "react";
import API from "../../services/api";
import "./PatientPages.css";

function QueueToken() {
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchMyQueue = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/queue/my");

        setQueue(response.data?.appointment || null);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your queue token."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyQueue();
  }, []);

  // Download appointment token PDF
  const handleDownloadPDF = async () => {
    if (!queue?._id) return;

    try {
      setDownloading(true);

      const response = await API.get(
        `/pdf/appointment/${queue._id}`,
        {
          responseType: "blob",
        }
      );

      const pdfBlob = new Blob(
        [response.data],
        { type: "application/pdf" }
      );

      const downloadUrl = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `SmartCare-Appointment-${queue._id}.pdf`;

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error("PDF Download Error:", err);
      alert("Unable to download your appointment PDF.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="patient-page" role="status">
        Loading your queue token...
      </div>
    );
  }

  if (error) {
    return (
      <div className="patient-page">
        <p className="patient-empty-message" role="alert">
          {error}
        </p>
      </div>
    );
  }

  const appointmentDate = queue?.appointmentDate
    ? new Date(queue.appointmentDate).toLocaleDateString(
        "en-PK",
        {
          day: "numeric",
          month: "short",
          year: "numeric",
        }
      )
    : "N/A";

  return (
    <div className="patient-page">
      <div className="patient-page-heading">
        <h1>My Queue Token</h1>
        <p>View and download your active appointment token.</p>
      </div>

      {queue ? (
        <div className="queue-token-card">
          <div
            className="queue-token-icon"
            aria-hidden="true"
          >
            🎫
          </div>

          <p className="queue-token-label">
            YOUR TOKEN NUMBER
          </p>

          <h2>{queue.tokenNumber ?? "N/A"}</h2>

          <div className="queue-token-details">
            <p>
              <strong>Doctor:</strong>{" "}
              {queue.doctor?.user?.name || "N/A"}
            </p>

            <p>
              <strong>Department:</strong>{" "}
              {queue.department?.name || "N/A"}
            </p>

            <p>
              <strong>Date:</strong> {appointmentDate}
            </p>

            <p>
              <strong>Time:</strong>{" "}
              {queue.timeSlot || "N/A"}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {queue.status || "N/A"}
            </p>
          </div>

          <p className="queue-token-note">
            Please keep your token available when visiting
            the hospital.
          </p>

          <button
            type="button"
            className="patient-primary-btn"
            onClick={handleDownloadPDF}
            disabled={downloading || !queue.tokenNumber}
          >
            {downloading
              ? "Downloading PDF..."
              : "Download Token PDF"}
          </button>
        </div>
      ) : (
        <div className="patient-form-card">
          <h2>No Active Queue Token</h2>
          <p>
            You currently have no active appointment token.
          </p>
        </div>
      )}
    </div>
  );
}

export default QueueToken;
