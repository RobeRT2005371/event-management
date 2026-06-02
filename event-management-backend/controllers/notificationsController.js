const pool = require('../db');
const socketHelper = require('../socket');

const createNotificationForUser = async (userId, title, message) => {
  return pool.query(
    'INSERT INTO notifications (user_id, title, message) VALUES ($1, $2, $3)',
    [userId, title, message]
  );
};

const createNotificationForAllUsers = async (title, message) => {
  return pool.query(
    'INSERT INTO notifications (user_id, title, message) SELECT id, $1, $2 FROM users',
    [title, message]
  );
};

const getNotifications = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });
    const result = await pool.query('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch notifications' });
  }
};

const markRead = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });
    await pool.query('UPDATE notifications SET read = TRUE WHERE id = $1 AND user_id = $2', [id, userId]);
    res.json({ message: 'Marked read' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not mark notification' });
  }
};

const createNotification = async (req, res) => {
  try {
    const { userId, title, message } = req.body;
    const senderId = req.user?.id;
    const senderRole = req.user?.role;
    if (!senderId) return res.status(401).json({ message: 'Unauthorized' });
    if (!['admin', 'staff'].includes(senderRole)) return res.status(403).json({ message: 'Forbidden' });
    if (!title || !message) return res.status(400).json({ message: 'Title and message are required' });

    if (userId) {
      await createNotificationForUser(userId, title, message);
      // emit to specific user if connected
      try {
        const socketId = socketHelper.getUserSocketId(userId);
        const io = socketHelper.getIO();
        const payload = { title, message, userId };
        if (socketId && io) io.to(socketId).emit('notification', payload);
        if (io) io.emit('notification_all', payload); // also broadcast for any listeners
      } catch (e) {
        console.error('Socket emit error:', e);
      }
    } else {
      await createNotificationForAllUsers(title, message);
      // broadcast to all connected sockets
      try {
        const io = socketHelper.getIO();
        if (io) io.emit('notification_all', { title, message });
      } catch (e) {
        console.error('Socket broadcast error:', e);
      }
    }

    res.status(201).json({ message: 'Notification created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create notification' });
  }
};

module.exports = {
  getNotifications,
  markRead,
  createNotification,
  createNotificationForUser,
  createNotificationForAllUsers,
};
