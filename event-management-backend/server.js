const express = require("express");
const cors = require("cors");
require("dotenv").config();
require("./db");

const eventRoutes = require("./routes/eventRoutes");
const authRoutes = require("./routes/authRoutes");
const registrationRoutes = require("./routes/registrationRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const userRoutes = require("./routes/userRoutes");
const pool = require('./db');

const http = require('http');
const { Server } = require('socket.io');
const socketHelper = require('./socket');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/events", eventRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/register", registrationRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/users", userRoutes);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
socketHelper.initSocket(io);

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
app.get("/events", (req, res) => {
  res.json([
    {
      id: 1,
      title: "Football Match",
      description: "Exciting football game",
      date: "2026-06-01",
      location: "Ndola Stadium",
      image: "/image/football.jpg"
    },
    {
      id: 2,
      title: "Volleyball Match",
      description: "Competitive volleyball tournament",
      date: "2026-06-05",
      location: "Sports Complex",
      image: "/image/volleyball.jpg"
    },
    {
      id: 3,
      title: "Chess Tournament",
      description: "Strategic chess battles",
      date: "2026-06-10",
      location: "Community Hall",
      image: "/image/chess.jpg"
    },
    {
      id: 4,
      title: "Tennis Championship",
      description: "Grand tennis finals",
      date: "2026-06-15",
      location: "National Tennis Court",
      image: "/image/tennis.jpg"
    }
  ]);
});
