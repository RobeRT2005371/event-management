import { io } from "socket.io-client";

let socket = null;

/**
 * Connect to the backend socket server
 * @param {string} token - optional auth token
 * @returns {object} socket instance
 */
export function connectSocket(token) {
  if (socket) return socket;

  const url = process.env.REACT_APP_API_URL || "http://localhost:3000";

  socket = io(url, {
    path: "/socket.io",
    auth: { token },
  });

  socket.on("connect", () => console.log("✅ Socket connected:", socket.id));
  socket.on("disconnect", () => console.log("❌ Socket disconnected"));

  return socket;
}

/**
 * Identify the user to the server
 * @param {string} userId
 */
export function identify(userId) {
  if (!socket) return;
  socket.emit("identify", { userId });
}

/**
 * Get the current socket instance
 * @returns {object|null} socket instance
 */
export function getSocket() {
  return socket;
}

/**
 * Export all functions together for convenience
 */
export default {
  connectSocket,
  identify,
  getSocket,
};
