
require("dotenv").config();

const bcrypt = require("bcrypt");
const pool = require("../config/db");

async function seedDatabase() {
  try {
    const name = "Sweety Demo User";
    const email = "demo@sweety.com";
    const password = "Demo@123";

    // Hash the demo password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create demo user or reuse existing one
    const userResult = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [name, email, passwordHash]
    );

    const userId = userResult.rows[0].id;

    // Sample glucose readings
    const readings = [
      ["Morning", 110],
      ["After breakfast", 145],
      ["After lunch", 130],
      ["After dinner", 120],
    ];

    for (const [timeSlot, glucoseValue] of readings) {
      await pool.query(
        `INSERT INTO readings
         (user_id, reading_date, time_slot, glucose_value)
         VALUES ($1, CURRENT_DATE, $2, $3)
         ON CONFLICT (user_id, reading_date, time_slot)
         DO NOTHING`,
        [userId, timeSlot, glucoseValue]
      );
    }

    console.log("Demo data inserted successfully!");
    console.log("--------------------------------");
    console.log("Email: demo@sweety.com");
    console.log("Password: Demo@123");
    console.log("--------------------------------");

  } catch (error) {
    console.error("Seed Error:", error);
  } finally {
    await pool.end();
  }
}

seedDatabase();
