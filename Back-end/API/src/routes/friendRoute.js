const express = require("express");
const FriendController = require("../controller/friendController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Apply auth middleware to all friend routes
router.use(authMiddleware);

// Friend management routes
router.post("/send-request", FriendController.sendFriendRequest);
router.post("/accept-request", FriendController.acceptFriendRequest);
router.post("/reject-request", FriendController.rejectFriendRequest);
router.post("/remove-friend", FriendController.removeFriend);
router.get("/get-friends/:userId", FriendController.getFriends);
router.get("/get-friend-requests/:userId", FriendController.getFriendRequests);
router.get("/search-users", FriendController.searchUsers);
router.get(
  "/get-friends-for-sharing/:userId",
  FriendController.getFriendsForSharing
);

module.exports = router;
