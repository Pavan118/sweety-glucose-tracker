
const pool = require("../config/db");

// Reusable date validation
const isValidReadingDate = async (date) => {
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (typeof date !== "string" || !datePattern.test(date)) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        return false;
    }

    const result = await pool.query(
        "SELECT TO_CHAR(CURRENT_DATE, 'YYYY-MM-DD') AS today"
    );

    return date <= result.rows[0].today;
};

// Validate reading ID
const isValidId = (id) => {
    return /^\d+$/.test(id) && Number(id) > 0;
};

// CREATE READING
const createReading = async (req, res) => {
    try {
        const { reading_date, time_slot, glucose_value } = req.body;
        const userId = req.user.id;

        if (!reading_date || !time_slot || glucose_value === undefined) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const value = Number(glucose_value);

        if (!Number.isInteger(value) || value < 40 || value > 600) {
            return res.status(400).json({
                message: "Glucose value must be an integer between 40 and 600"
            });
        }

        const validDate = await isValidReadingDate(reading_date);

        if (!validDate) {
            return res.status(400).json({
                message: "Invalid date or future dates are not allowed. Use YYYY-MM-DD"
            });
        }

        const allowedSlots = [
            "Morning",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot"
            });
        }

        const countResult = await pool.query(
            `SELECT COUNT(*)
             FROM readings
             WHERE user_id = $1 AND reading_date = $2`,
            [userId, reading_date]
        );

        if (Number(countResult.rows[0].count) >= 4) {
            return res.status(400).json({
                message: "Maximum four readings allowed per day"
            });
        }

        const result = await pool.query(
            `INSERT INTO readings
             (user_id, reading_date, time_slot, glucose_value)
             VALUES ($1, $2, $3, $4)
             RETURNING
                id,
                user_id,
                TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                time_slot,
                glucose_value,
                created_at`,
            [userId, reading_date, time_slot, value]
        );

        return res.status(201).json({
            message: "Glucose reading added successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Reading already exists for this time slot"
            });
        }

        console.error("Create reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// GET ALL READINGS
const getReadings = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                id,
                user_id,
                TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                time_slot,
                glucose_value,
                created_at
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, id DESC`,
            [userId]
        );

        return res.status(200).json({
            message: "Readings fetched successfully",
            count: result.rows.length,
            readings: result.rows
        });

    } catch (error) {
        console.error("Get readings error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// UPDATE READING
const updateReading = async (req, res) => {
    try {
        const { id } = req.params;
        const { reading_date, time_slot, glucose_value } = req.body;
        const userId = req.user.id;

        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        if (!reading_date || !time_slot || glucose_value === undefined) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const value = Number(glucose_value);

        if (!Number.isInteger(value) || value < 40 || value > 600) {
            return res.status(400).json({
                message: "Glucose value must be an integer between 40 and 600"
            });
        }

        const allowedSlots = [
            "Morning",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot"
            });
        }

        const validDate = await isValidReadingDate(reading_date);

        if (!validDate) {
            return res.status(400).json({
                message: "Invalid date or future dates are not allowed. Use YYYY-MM-DD"
            });
        }

        const existingReading = await pool.query(
            "SELECT id FROM readings WHERE id = $1 AND user_id = $2",
            [id, userId]
        );

        if (existingReading.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 time_slot = $2,
                 glucose_value = $3
             WHERE id = $4 AND user_id = $5
             RETURNING
                id,
                user_id,
                TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                time_slot,
                glucose_value,
                created_at`,
            [reading_date, time_slot, value, id, userId]
        );

        return res.status(200).json({
            message: "Reading updated successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Reading already exists for this time slot"
            });
        }

        console.error("Update reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// DELETE READING
const deleteReading = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING
                id,
                TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                time_slot,
                glucose_value`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        return res.status(200).json({
            message: "Reading deleted successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error("Delete reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// DAILY REPORT
const getDailyReport = async (req, res) => {
    try {
        const userId = req.user.id;
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                message: "Date is required. Use ?date=YYYY-MM-DD"
            });
        }

        const validDate = await isValidReadingDate(date);

        if (!validDate) {
            return res.status(400).json({
                message: "Invalid date or future dates are not allowed. Use YYYY-MM-DD"
            });
        }

        const result = await pool.query(
            `SELECT
                id,
                TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                time_slot,
                glucose_value
             FROM readings
             WHERE user_id = $1 AND reading_date = $2
             ORDER BY
                CASE time_slot
                    WHEN 'Morning' THEN 1
                    WHEN 'After breakfast' THEN 2
                    WHEN 'After lunch' THEN 3
                    WHEN 'After dinner' THEN 4
                END`,
            [userId, date]
        );

        const values = result.rows.map(
            reading => reading.glucose_value
        );

        const count = values.length;

        const report = {
            date,
            count,
            highest: count ? Math.max(...values) : 0,
            lowest: count ? Math.min(...values) : 0,
            average: count
                ? Number(
                    (values.reduce((sum, value) => sum + value, 0) / count).toFixed(1)
                )
                : 0,
            readings: result.rows
        };

        return res.status(200).json({
            message: count
                ? "Daily report fetched successfully"
                : "No readings found for this date",
            report
        });

    } catch (error) {
        console.error("Daily report error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// MONTH-TO-DATE REPORT
const getMonthToDateReport = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                COUNT(*) AS count,
                COALESCE(MAX(glucose_value), 0) AS highest,
                COALESCE(MIN(glucose_value), 0) AS lowest,
                COALESCE(ROUND(AVG(glucose_value), 1), 0) AS average
             FROM readings
             WHERE user_id = $1
             AND reading_date >= DATE_TRUNC('month', CURRENT_DATE)::DATE
             AND reading_date <= CURRENT_DATE`,
            [userId]
        );

        const row = result.rows[0];

        return res.status(200).json({
            message: "Month-to-date report fetched successfully",
            report: {
                count: Number(row.count),
                highest: Number(row.highest),
                lowest: Number(row.lowest),
                average: Number(row.average)
            }
        });

    } catch (error) {
        console.error("Month-to-date report error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// PREVIOUS MONTH REPORT
const getPreviousMonthReport = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                COUNT(*) AS count,
                COALESCE(MAX(glucose_value), 0) AS highest,
                COALESCE(MIN(glucose_value), 0) AS lowest,
                COALESCE(ROUND(AVG(glucose_value), 1), 0) AS average
             FROM readings
             WHERE user_id = $1
             AND reading_date >=
                 (DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month')::DATE
             AND reading_date <
                 DATE_TRUNC('month', CURRENT_DATE)::DATE`,
            [userId]
        );

        const row = result.rows[0];

        return res.status(200).json({
            message: "Previous month report fetched successfully",
            report: {
                count: Number(row.count),
                highest: Number(row.highest),
                lowest: Number(row.lowest),
                average: Number(row.average)
            }
        });

    } catch (error) {
        console.error("Previous month report error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = {
    createReading,
    getReadings,
    updateReading,
    deleteReading,
    getDailyReport,
    getMonthToDateReport,
    getPreviousMonthReport
};
