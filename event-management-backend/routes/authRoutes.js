const express = require("express");
const router = express.Router();
const { registerUser, loginUser, verifyUser, resendVerification, forgotPassword } = require("../controllers/authController");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/verify", verifyUser);
router.post("/resend-code", resendVerification);
router.post("/forgot-password", forgotPassword);

module.exports = router;
