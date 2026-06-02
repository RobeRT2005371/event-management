const express = require("express");
const router = express.Router();
const { getEvents, createEvent, getEventById } = require("../controllers/eventController");
const { protect } = require("../middleware/authMiddleware");

// GET all events (public)
router.get("/", getEvents);

// POST new event (protected - staff/admin only)
router.post("/", protect, createEvent);

// GET single event
router.get("/:id", getEventById);

module.exports = router;
