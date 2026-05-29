import Notification from '../models/Notification.js';

// @desc    Get all notifications for logged in user (global broadcast + specific to user)
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res) => {
  try {
    // Find where userId is null (global) or matches the studentId
    const notifications = await Notification.find({});
    
    // Filter matching notifications
    const filtered = notifications.filter(notif => {
      return notif.userId === null || notif.userId === req.user._id;
    });

    // Map to include a dynamic "read" boolean for client display convenience
    const data = filtered.map(notif => {
      const isRead = notif.readBy ? notif.readBy.includes(req.user._id) : false;
      return {
        ...notif,
        read: isRead
      };
    });

    // Sort descending by date
    data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching notifications' });
  }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markNotificationRead = async (req, res) => {
  const { id } = req.params;

  try {
    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    // Add user ID to readBy array if not already present
    if (!notification.readBy) {
      notification.readBy = [];
    }

    if (!notification.readBy.includes(req.user._id)) {
      await Notification.findByIdAndUpdate(id, {
        $push: { readBy: req.user._id }
      });
    }

    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ success: false, message: 'Server error marking notification read' });
  }
};

// @desc    Create a manual broadcast notification
// @route   POST /api/notifications/broadcast
// @access  Private/Admin
export const createBroadcastNotification = async (req, res) => {
  const { title, message } = req.body;

  try {
    const notification = await Notification.create({
      userId: null, // Global
      title,
      message,
      readBy: []
    });

    res.status(201).json({ success: true, data: notification });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error creating notice' });
  }
};
