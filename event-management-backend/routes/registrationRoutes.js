const express = require("express");
const router = express.Router();
const { registerForEvent, getUserRegistrations, getEventRegistrations, getRegistrationsSummary } = require("../controllers/registrationController");
const { protect, restrictToRoles } = require("../middleware/authMiddleware");

// Register for an event (protected route)
router.post("/", protect, registerForEvent);

// Get user's registrations
router.get("/", protect, getUserRegistrations);

// Get registration summary for staff/admin
router.get("/summary", protect, restrictToRoles("staff", "admin"), getRegistrationsSummary);

// Get registration list for a specific event (staff/admin only)
router.get("/event/:eventId", protect, restrictToRoles("staff", "admin"), getEventRegistrations);

module.exports = router;


