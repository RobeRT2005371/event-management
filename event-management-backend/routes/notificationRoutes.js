const express = require('express');
const router = express.Router();
const { getNotifications, markRead, createNotification } = require('../controllers/notificationsController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getNotifications);
router.post('/', protect, createNotification);
router.post('/:id/read', protect, markRead);

module.exports = router;
