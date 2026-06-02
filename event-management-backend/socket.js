const jwt = require('jsonwebtoken');

let io = null;
const userSockets = new Map(); // userId -> socket.id

function initSocket(serverIo) {
  io = serverIo;

  // auth middleware for sockets
  io.use((socket, next) => {
    try {
      // support token in handshake auth or in headers
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, '') || null;
      if (!token) return next();
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      return next();
    } catch (err) {
      console.warn('Socket auth failed:', err.message);
      return next();
    }
  });

  io.on('connection', (socket) => {
    console.log('Socket connected', socket.id, 'userId=', socket.userId || 'n/a');
    if (socket.userId) {
      userSockets.set(Number(socket.userId), socket.id);
    }

    // fallback identify for older clients
    socket.on('identify', (data) => {
      try {
        const userId = data?.userId;
        if (userId) {
          userSockets.set(Number(userId), socket.id);
          socket.userId = Number(userId);
        }
      } catch (e) {
        // ignore
      }
    });

    socket.on('disconnect', () => {
      if (socket.userId) userSockets.delete(socket.userId);
      console.log('Socket disconnected', socket.id);
    });
  });
}

function getIO() { return io; }
function getUserSocketId(userId) { return userSockets.get(Number(userId)); }

module.exports = { initSocket, getIO, getUserSocketId };
