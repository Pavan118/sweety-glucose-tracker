
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function EditReading() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    reading_date: "",
    time_slot: "Morning",
    glucose_value: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const fetchReading = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await api.get("/readings", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const readings = response.data.readings || [];

        const reading = readings.find(
          (item) => String(item.id) === String(id)
        );

        if (!reading) {
          setError("Reading not found.");
          return;
        }

        setFormData({
          reading_date: reading.reading_date.split("T")[0],
          time_slot: reading.time_slot,
          glucose_value: reading.glucose_value,
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load reading."
        );
      } finally {
        setFetching(false);
      }
    };

    fetchReading();
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/readings/${id}`,
        {
          ...formData,
          glucose_value: Number(formData.glucose_value),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Reading updated successfully!");
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update reading."
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="dashboard-message">
        <h2>Loading reading...</h2>
      </div>
    );
  }

  return (
    <div className="reading-page">
      <div className="reading-container">

        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>

        <div className="reading-form-card">
          <h1>Edit Glucose Reading</h1>

          <p className="form-subtitle">
            Update your blood glucose reading.
          </p>

          {error && (
            <div className="form-error">{error}</div>
          )}

          {!error && (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Reading Date</label>
                <input
                  type="date"
                  name="reading_date"
                  value={formData.reading_date}
                  onChange={handleChange}
                  max={getToday()}
                  required
                />
              </div>

              <div className="form-group">
                <label>Time Slot</label>
                <select
                  name="time_slot"
                  value={formData.time_slot}
                  onChange={handleChange}
                  required
                >
                  <option value="Morning">Morning</option>
                  <option value="After breakfast">After breakfast</option>
                  <option value="After lunch">After lunch</option>
                  <option value="After dinner">After dinner</option>
                </select>
              </div>

              <div className="form-group">
                <label>Glucose Value (mg/dL)</label>
                <input
                  type="number"
                  name="glucose_value"
                  value={formData.glucose_value}
                  onChange={handleChange}
                  min="40"
                  max="600"
                  step="1"
                  required
                />
                <small>Allowed range: 40–600 mg/dL</small>
              </div>

              <button
                type="submit"
                className="save-reading-button"
                disabled={loading}
              >
                {loading ? "Updating..." : "Update Reading"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default EditReading;
