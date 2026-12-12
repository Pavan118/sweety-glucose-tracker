const express = require("express");
const router = express.Router();

const {
    createReading,
    getReadings,
    updateReading,
    deleteReading,
    getDailyReport,
    getMonthToDateReport,
    getPreviousMonthReport
} = require("../controllers/readingController");

const authMiddleware = require("../middleware/authMiddleware");

// Create a reading
router.post("/", authMiddleware, createReading);

// Get all readings for the logged-in user
router.get("/", authMiddleware, getReadings);

// Update a reading
router.put("/:id", authMiddleware, updateReading);

// Delete a reading
router.delete("/:id", authMiddleware, deleteReading);

// Daily glucose report
router.get("/report/daily", authMiddleware, getDailyReport);

// Month-to-date report
router.get("/report/month-to-date", authMiddleware, getMonthToDateReport);

// Previous month report
router.get("/report/previous-month", authMiddleware, getPreviousMonthReport);

module.exports = router;