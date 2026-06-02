const pool = require('./db');

async function setAllVerified() {
  try {
    await pool.query('UPDATE users SET verified = TRUE');
    console.log('All users marked as verified.');
    process.exit(0);
  } catch (err) {
    console.error('Failed to update users:', err);
    process.exit(1);
  }
}

setAllVerified();
