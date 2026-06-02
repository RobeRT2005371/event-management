const pool = require("../db");

// Get all events
const getAllEvents = async () => {
  const result = await pool.query("SELECT * FROM events ORDER BY date ASC");
  return result.rows;
};
app.get('/events', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM events');
    res.json(result.rows);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Create new event
const createEvent = async ({ title, date, location, image }) => {
  const result = await pool.query(
    "INSERT INTO events (title, date, location, image) VALUES ($1, $2, $3, $4) RETURNING *",
    [title, date, location, image]
  );
  return result.rows[0];
};

module.exports = { getAllEvents, createEvent };
