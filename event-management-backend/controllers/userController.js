const pool = require('../db');

const getUsers = async (req, res) => {
  try {
    const role = req.user?.role;
    if (!['admin', 'staff'].includes(role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const result = await pool.query('SELECT id, name, email, role, verified FROM users ORDER BY name ASC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch users' });
  }
};

module.exports = { getUsers };
