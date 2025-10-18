const express = require("express");
const notificationController = require("../controller/NotificationController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Apply auth middleware to all notification routes
router.use(authMiddleware);

router.post("/create", notificationController.createNotification);
router.get("/user/:userId", notificationController.getNotifications);
router.post("/mark-read", notificationController.markAsRead);
router.get("/unread-count/:userId", notificationController.getUnreadCount);

module.exports = router;
