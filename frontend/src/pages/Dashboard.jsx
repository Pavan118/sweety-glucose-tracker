import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
  const [report, setReport] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [previousMonthReport, setPreviousMonthReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  const authHeaders = {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  };

  useEffect(() => {
    async function fetchReports() {
      try {
        const today = new Date().toLocaleDateString("en-CA");

        const [dailyResponse, monthlyResponse, previousResponse] =
          await Promise.all([
            api.get(`/readings/report/daily?date=${today}`, {
              headers: authHeaders,
            }),
            api.get("/readings/report/month-to-date", {
              headers: authHeaders,
            }),
            api.get("/readings/report/previous-month", {
              headers: authHeaders,
            }),
          ]);

        setReport(dailyResponse.data.report);
        setMonthlyReport(monthlyResponse.data.report);
        setPreviousMonthReport(previousResponse.data.report);
      } catch (err) {
        console.error("Report Error:", err);
        setError("Unable to fetch reports. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchReports();
  }, []);

  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this reading?",
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/readings/${id}`, {
        headers: authHeaders,
      });

      // Refresh dashboard reports after deletion
      window.location.reload();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete reading.");
    }
  }

  function SummaryCard({ title, value, unit = "mg/dL", icon }) {
    return (
      <div className="summary-card">
        <div className="summary-card-top">
          <span>{title}</span>
          <span className="summary-icon">{icon}</span>
        </div>
        <h3>
          {value ?? 0}
          {unit && <small> {unit}</small>}
        </h3>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="dashboard-message">
        <h2>Loading your dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-message error-message">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div>
          <h1>Welcome to Sweety ❤️</h1>
          <p>Your personal Blood Glucose Tracker</p>
        </div>

        <button
          className="primary-button"
          onClick={() => navigate("/add-reading")}
        >
          + Add Reading
        </button>
        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {/* Daily Summary */}
      <section className="report-section">
        <h2 className="section-title">Today's Summary</h2>

        <div className="summary-grid">
          <SummaryCard
            title="Highest Reading"
            value={report?.highest}
            icon="↗"
          />
          <SummaryCard title="Lowest Reading" value={report?.lowest} icon="↘" />
          <SummaryCard
            title="Average Reading"
            value={report?.average}
            icon="◉"
          />
          <SummaryCard
            title="Total Readings"
            value={report?.count}
            unit="/ 4"
            icon="▤"
          />
        </div>
      </section>

      {/* Today's Readings */}
      <section className="report-section">
        <h2 className="section-title">Today's Readings</h2>

        {report?.readings?.length > 0 ? (
          <div className="readings-list">
            {report.readings.map((reading) => (
              <div className="reading-card" key={reading.id}>
                <div className="reading-info">
                  <span className="reading-slot">{reading.time_slot}</span>
                  <h3>{reading.glucose_value} mg/dL</h3>
                </div>

                <div className="reading-actions">
                  <button
                    className="edit-button"
                    onClick={() => navigate(`/edit-reading/${reading.id}`)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => handleDelete(reading.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>No readings recorded today</h3>
            <p>Add your first glucose reading to get started.</p>
            <button
              className="primary-button"
              onClick={() => navigate("/add-reading")}
            >
              Add First Reading
            </button>
          </div>
        )}
      </section>

      {/* Month-to-Date Summary */}
      <section className="report-section">
        <h2 className="section-title">Month-to-Date Summary</h2>

        <div className="summary-grid">
          <SummaryCard
            title="Highest Reading"
            value={monthlyReport?.highest}
            icon="↗"
          />
          <SummaryCard
            title="Lowest Reading"
            value={monthlyReport?.lowest}
            icon="↘"
          />
          <SummaryCard
            title="Average Reading"
            value={monthlyReport?.average}
            icon="◉"
          />
          <SummaryCard
            title="Total Readings"
            value={monthlyReport?.count}
            unit=""
            icon="▤"
          />
        </div>
      </section>

      {/* Previous Month Summary */}
      <section className="report-section">
        <h2 className="section-title">Previous Month Summary</h2>

        <div className="summary-grid">
          <SummaryCard
            title="Highest Reading"
            value={previousMonthReport?.highest}
            icon="↗"
          />
          <SummaryCard
            title="Lowest Reading"
            value={previousMonthReport?.lowest}
            icon="↘"
          />
          <SummaryCard
            title="Average Reading"
            value={previousMonthReport?.average}
            icon="◉"
          />
          <SummaryCard
            title="Total Readings"
            value={previousMonthReport?.count}
            unit=""
            icon="▤"
          />
        </div>
      </section>

      <footer className="dashboard-footer">
        <p>Made with ❤️ for better health tracking | Sweety</p>
      </footer>
    </div>
  );
}

export default Dashboard;
