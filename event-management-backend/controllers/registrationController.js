const pool = require("../db");

const createNotificationForUser = async (userId, title, message) => {
  await pool.query(
    "INSERT INTO notifications (user_id, title, message) VALUES ($1, $2, $3)",
    [userId, title, message]
  );
};

// Register for an event
const registerForEvent = async (req, res) => {
  const { eventId } = req.body;
  const userId = req.user?.id;

  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    const result = await pool.query(
      "INSERT INTO registrations (event_id, user_id) VALUES ($1, $2) RETURNING *",
      [eventId, userId]
    );

    const eventResult = await pool.query("SELECT title FROM events WHERE id = $1", [eventId]);
    const eventTitle = eventResult.rows[0]?.title || "your event";
    await createNotificationForUser(
      userId,
      "Registration confirmed",
      `You have successfully registered for ${eventTitle}.`
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Registration failed" });
  }
};

// Get registrations for current user
const getUserRegistrations = async (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    const result = await pool.query(
      `SELECT r.id, e.id as event_id, e.title, e.date, e.location
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE r.user_id = $1
       ORDER BY r.registered_at DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch registrations" });
  }
};

// Get registrations for a specific event (staff/admin only)
const getEventRegistrations = async (req, res) => {
  const { eventId } = req.params;

  try {
    const result = await pool.query(
      `SELECT r.id as registration_id, u.id as student_id, u.first_name, u.last_name, u.email, u.student_id as student_number, r.registered_at
       FROM registrations r
       JOIN users u ON r.user_id = u.id
       WHERE r.event_id = $1
       ORDER BY r.registered_at DESC`,
      [eventId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch event registrations" });
  }
};

const getRegistrationsSummary = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT e.id as event_id, e.title, e.location, COALESCE(COUNT(r.id), 0) as registrations
       FROM events e
       LEFT JOIN registrations r ON r.event_id = e.id
       GROUP BY e.id
       ORDER BY registrations DESC, e.title ASC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch registrations summary" });
  }
};

module.exports = { registerForEvent, getUserRegistrations, getEventRegistrations, getRegistrationsSummary };
