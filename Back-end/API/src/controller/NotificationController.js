const Notification = require("../model/Notification");

const notificationController = {
  // Create a new notification
  createNotification: async (req, res) => {
    try {
      const {
        recipientId,
        senderId,
        senderUsername,
        senderProfilePicture,
        type,
        postId,
      } = req.body;

      const notification = new Notification({
        recipientId,
        senderId,
        senderUsername,
        senderProfilePicture,
        type,
        postId,
      });

      await notification.save();
      res.status(201).json(notification);
    } catch (error) {
      console.error("Error creating notification:", error);
      res.status(400).json({ message: error.message });
    }
  },

  // Get notifications for a user
  getNotifications: async (req, res) => {
    try {
      const { userId } = req.params;
      const notifications = await Notification.find({ recipientId: userId })
        .sort("-createdAt")
        .limit(50);

      res.status(200).json(notifications);
    } catch (error) {
      console.error("Error getting notifications:", error);
      res.status(400).json({ message: error.message });
    }
  },

  // Mark notifications as read
  markAsRead: async (req, res) => {
    try {
      const { notificationIds } = req.body;
      await Notification.updateMany(
        { _id: { $in: notificationIds } },
        { $set: { read: true } }
      );
      res.status(200).json({ message: "Notifications marked as read" });
    } catch (error) {
      console.error("Error marking notifications as read:", error);
      res.status(400).json({ message: error.message });
    }
  },

  // Get unread notifications count
  getUnreadCount: async (req, res) => {
    try {
      const { userId } = req.params;
      const count = await Notification.countDocuments({
        recipientId: userId,
        read: false,
      });
      res.status(200).json({ count });
    } catch (error) {
      console.error("Error getting unread count:", error);
      res.status(400).json({ message: error.message });
    }
  },
};

module.exports = notificationController;
