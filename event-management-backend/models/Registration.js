const pool = require("../db");

// Register user for an event
const registerUserForEvent = async ({ eventId, userId }) => {
  const result = await pool.query(
    "INSERT INTO registrations (event_id, user_id) VALUES ($1, $2) RETURNING *",
    [eventId, userId]
  );
  return result.rows[0];
};

// Get registrations for a user
const getUserRegistrations = async (userId) => {
  const result = await pool.query(
    `SELECT r.id, e.title, e.date, e.location
     FROM registrations r
     JOIN events e ON r.event_id = e.id
     WHERE r.user_id = $1`,
    [userId]
  );
  return result.rows;
};

module.exports = { registerUserForEvent, getUserRegistrations };
