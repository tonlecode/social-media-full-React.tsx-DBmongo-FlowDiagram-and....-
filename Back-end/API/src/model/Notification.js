const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  recipientId: {
    type: String,
    required: true,
  },
  senderId: {
    type: String,
    required: true,
  },
  senderUsername: {
    type: String,
    required: true,
  },
  senderProfilePicture: String,
  type: {
    type: String,
    enum: ["share", "like", "comment", "friend_request"],
    required: true,
  },
  postId: String, // Optional, only for post-related notifications
  read: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Notification", notificationSchema);
