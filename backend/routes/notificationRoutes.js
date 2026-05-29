import express from 'express';
import { getNotifications, markNotificationRead, createBroadcastNotification } from '../controllers/notificationController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getNotifications);
router.put('/:id/read', protect, markNotificationRead);
router.post('/broadcast', protect, adminOnly, createBroadcastNotification);

export default router;
