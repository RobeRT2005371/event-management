const pool = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

// Register user
const registerUser = async (req, res) => {
  const { firstName, lastName, studentId, email, password, role = "student" } = req.body;
  try {
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const name = `${firstName} ${lastName}`;
    const hashedPassword = await bcrypt.hash(password, 10);
    // generate a simple verification code (for demo purposes)
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const result = await pool.query(
      "INSERT INTO users (first_name, last_name, student_id, name, email, password, role, verification_code, verified) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id, email, role, name, first_name, last_name, student_id",
      [firstName, lastName, studentId || null, name, email, hashedPassword, role, verificationCode, false]
    );

    // Try to send verification email if SMTP is configured; otherwise return code in response for testing.
    let emailSent = false;
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        await transporter.sendMail({
          from: process.env.EMAIL_FROM || process.env.SMTP_USER,
          to: email,
          subject: 'Your verification code',
          text: `Your verification code is: ${verificationCode}`,
        });
        emailSent = true;
      } catch (mailErr) {
        console.error('Failed to send verification email:', mailErr);
      }
    }

    const responsePayload = { message: 'User registered successfully', user: result.rows[0] };
    if (!emailSent) responsePayload.verificationCode = verificationCode;
    else responsePayload.message += ' Verification email sent.';

    res.status(201).json(responsePayload);
  } catch (error) {
    console.error("Registration error:", error);
    if (error.code === '23505') {
      res.status(400).json({ message: "Email already registered" });
    } else {
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  }
};

// Verify user via code
const verifyUser = async (req, res) => {
  const { code } = req.body;
  try {
    if (!code) return res.status(400).json({ message: 'Verification code required' });
    const result = await pool.query('SELECT * FROM users WHERE verification_code = $1', [code]);
    const user = result.rows[0];
    if (!user) return res.status(400).json({ message: 'Invalid verification code' });

    await pool.query('UPDATE users SET verified = TRUE, verification_code = NULL WHERE id = $1', [user.id]);

    // create JWT and return user
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Verification failed' });
  }
};
// Send verification code to staff email
const sendVerificationCode = async (req, res) => {
  const { email } = req.body;

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];

    if (!user) {
      return res.status(400).json({ message: "Invalid email address" });
    }

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    await pool.query("UPDATE users SET verification_code = $1 WHERE id = $2", [verificationCode, user.id]);

    // Send email
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to: email,
      subject: "Your Staff Verification Code",
      text: `Your verification code is: ${verificationCode}`,
    });

    res.json({ message: "Verification code sent to email" });
  } catch (err) {
    console.error("Verification error:", err);
    res.status(500).json({ message: "Failed to send verification code" });
  }
};
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];

    if (!user) {
      return res.status(400).json({ message: "Invalid email address" });
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    await pool.query("UPDATE users SET reset_code = $1 WHERE id = $2", [resetCode, user.id]);

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to: email,
      subject: "Password Reset Code",
      text: `Your password reset code is: ${resetCode}`,
    });

    res.json({ message: "Password reset code sent to email" });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ message: "Failed to send reset code" });
  }
};

// Login user
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    if (!user.verified) {
      return res.status(403).json({ message: "Please verify your account before logging in." });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({
      token,
      user: {
        id: user.id,
        firstName: user.first_name || null,
        lastName: user.last_name || null,
        studentId: user.student_id || null,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Login failed" });
  }
};

// Resend verification code
const resendVerification = async (req, res) => {
  const { email } = req.body;
  try {
    if (!email) return res.status(400).json({ message: 'Email required' });
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user) return res.status(400).json({ message: 'User not found' });
    if (user.verified) return res.status(400).json({ message: 'Account already verified' });

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    await pool.query('UPDATE users SET verification_code = $1 WHERE id = $2', [verificationCode, user.id]);

    let emailSent = false;
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const transporter = require('nodemailer').createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === 'true',
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
        await transporter.sendMail({
          from: process.env.EMAIL_FROM || process.env.SMTP_USER,
          to: email,
          subject: 'Your verification code',
          text: `Your verification code is: ${verificationCode}`,
        });
        emailSent = true;
      } catch (mailErr) {
        console.error('Failed to send verification email:', mailErr);
      }
    }

    const payload = { message: 'Verification code generated' };
    if (!emailSent) payload.verificationCode = verificationCode;
    else payload.message = 'Verification email sent';

    res.json(payload);
  } catch (err) {
    console.error('Resend verification error:', err);
    res.status(500).json({ message: 'Failed to resend verification code' });
  }
};

module.exports = { registerUser, loginUser, verifyUser, resendVerification, forgotPassword };
