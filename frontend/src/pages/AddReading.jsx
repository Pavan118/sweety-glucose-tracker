
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AddReading() {
  const navigate = useNavigate();

  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const [formData, setFormData] = useState({
    reading_date: getToday(),
    time_slot: "Morning",
    glucose_value: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

      await api.post(
        "/readings",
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

      alert("Reading added successfully!");
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to save reading."
      );
    } finally {
      setLoading(false);
    }
  };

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
          <h1>Add Glucose Reading</h1>

          <p className="form-subtitle">
            Record your blood glucose level.
          </p>

          <div className="form-note">
            Maximum four readings allowed per day.
          </div>

          {error && (
            <div className="form-error">{error}</div>
          )}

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
                placeholder="Enter glucose value"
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
              {loading ? "Saving..." : "Save Reading"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddReading;
