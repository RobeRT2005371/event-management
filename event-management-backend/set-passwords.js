const pool = require('./db');
const bcrypt = require('bcryptjs');

async function run() {
  try {
    const pwd = await bcrypt.hash('testpassword', 10);
    await pool.query("UPDATE users SET password = $1 WHERE email = 'john@example.com'", [pwd]);
    await pool.query("UPDATE users SET password = $1 WHERE email = 'admin@example.com'", [pwd]);
    await pool.query("UPDATE users SET password = $1 WHERE email = 'jane@example.com'", [pwd]);
    console.log('✅ Passwords updated to testpassword');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run();
