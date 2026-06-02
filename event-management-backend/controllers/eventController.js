const pool = require("../db");

const createNotificationForAllUsers = async (title, message) => {
  await pool.query(
    "INSERT INTO notifications (user_id, title, message) SELECT id, $1, $2 FROM users",
    [title, message]
  );
};

// GET all events
const getEvents = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM events ORDER BY date ASC");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET single event by id
const getEventById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("SELECT * FROM events WHERE id = $1", [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: "Event not found" });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST new event
const createEvent = async (req, res) => {
  const { title, description, date, location, image } = req.body;
  try {
    const userId = req.user?.id || null;
    const result = await pool.query(
      "INSERT INTO events (title, description, date, location, image, created_by) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [title, description || null, date, location, image || null, userId]
    );

    await createNotificationForAllUsers(
      "New event published",
      `A new event has been added: ${title}. Check it out on the dashboard.`
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Invalid data" });
  }
};

module.exports = { getEvents, createEvent, getEventById };
