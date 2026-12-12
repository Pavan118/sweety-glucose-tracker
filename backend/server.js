
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

// Test API
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to Sweety Glucose Tracker API"
    });
});

// Server
const PORT = process.env.PORT || 5000;

app.get("/api/health/db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.status(200).json({
            message: "Database connected successfully",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error("Database connection error:", error.message);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
