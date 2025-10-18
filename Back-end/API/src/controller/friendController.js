const User = require("../model/User");

const FriendController = {
  // Get friends list for sharing
  getFriendsForSharing: async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await User.findById(userId).populate({
        path: "friends",
        select: "_id username profile_picture_path",
      });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      return res.status(200).json({ friends: user.friends || [] });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  },

  // Send friend request
  sendFriendRequest: async (req, res) => {
    try {
      const { requesterId, recipientId } = req.body;

      const user = await User.findById(requesterId);
      const friend = await User.findById(recipientId);

      if (!user || !friend) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.friends.includes(recipientId)) {
        return res.status(400).json({ message: "Already friends" });
      }

      if (friend.friendRequests.includes(requesterId)) {
        return res.status(400).json({ message: "Friend request already sent" });
      }

      // Add to friend requests and sent requests
      friend.friendRequests.push(requesterId);
      user.sentRequests.push(recipientId);

      await user.save();
      await friend.save();

      return res.status(200).json({
        message: "Friend request sent successfully",
        friend: {
          _id: friend._id,
          username: friend.username,
          profile_picture_path: friend.profile_picture_path,
        },
      });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  },

  // Accept friend request
  acceptFriendRequest: async (req, res) => {
    try {
      const { requesterId, recipientId } = req.body;

      const requester = await User.findById(requesterId);
      const recipient = await User.findById(recipientId);

      if (!requester || !recipient) {
        return res.status(404).json({ message: "User not found" });
      }

      if (!recipient.friendRequests.includes(requesterId)) {
        return res.status(400).json({ message: "No friend request found" });
      }

      // Remove from requests
      recipient.friendRequests = recipient.friendRequests.filter(
        (id) => id.toString() !== requesterId
      );
      requester.sentRequests = requester.sentRequests.filter(
        (id) => id.toString() !== recipientId
      );

      // Add as friends
      recipient.friends.push(requesterId);
      requester.friends.push(recipientId);

      await requester.save();
      await recipient.save();

      return res.status(200).json({
        message: "Friend request accepted",
        friend: {
          _id: requester._id,
          username: requester.username,
          profile_picture_path: requester.profile_picture_path,
        },
      });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  },

  // Reject friend request
  rejectFriendRequest: async (req, res) => {
    try {
      const { requesterId, recipientId } = req.body;

      const requester = await User.findById(requesterId);
      const recipient = await User.findById(recipientId);

      if (!requester || !recipient) {
        return res.status(404).json({ message: "User not found" });
      }

      // Remove from requests
      recipient.friendRequests = recipient.friendRequests.filter(
        (id) => id.toString() !== requesterId
      );
      requester.sentRequests = requester.sentRequests.filter(
        (id) => id.toString() !== recipientId
      );

      await requester.save();
      await recipient.save();

      return res.status(200).json({ message: "Friend request rejected" });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  },

  // Remove friend
  removeFriend: async (req, res) => {
    try {
      const { userId, friendId } = req.body;

      const user = await User.findById(userId);
      const friend = await User.findById(friendId);

      if (!user || !friend) {
        return res.status(404).json({ message: "User not found" });
      }

      if (!user.friends.includes(friendId)) {
        return res.status(400).json({ message: "Not friends" });
      }

      user.friends = user.friends.filter((id) => id.toString() !== friendId);
      friend.friends = friend.friends.filter((id) => id.toString() !== userId);

      await user.save();
      await friend.save();

      return res.status(200).json({ message: "Friend removed successfully" });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  },

  // Get user's friends
  getFriends: async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await User.findById(userId).populate({
        path: "friends",
        select: "_id username profile_picture_path friends",
      });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (!user.friends) {
        return res.status(200).json({ friends: [] });
      }

      // Get mutual friends count for each friend
      const friendsWithMutualCount = await Promise.all(
        user.friends.map(async (friend) => {
          // Make sure to populate the friend's friends list
          const populatedFriend = await User.findById(friend._id).populate(
            "friends"
          );
          if (!populatedFriend) return null;

          const mutualFriends = populatedFriend.friends
            .filter((fId) =>
              user.friends.some((uId) => uId.toString() === fId.toString())
            )
            .filter(Boolean); // Remove any null values

          return {
            _id: friend._id,
            username: friend.username,
            profile_picture_path: friend.profile_picture_path,
            mutual_friends_count: mutualFriends.length,
          };
        })
      ).then((friends) => friends.filter(Boolean)); // Remove any null values

      return res.status(200).json({ friends: friendsWithMutualCount });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  },

  // Get friend requests
  getFriendRequests: async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await User.findById(userId)
        .populate({
          path: "friendRequests",
          select: "_id username profile_picture_path",
        })
        .populate({
          path: "sentRequests",
          select: "_id username profile_picture_path",
        });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      return res.status(200).json({
        receivedRequests: user.friendRequests || [],
        sentRequests: user.sentRequests || [],
      });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  },

  // Search users
  searchUsers: async (req, res) => {
    try {
      const { query } = req.query;
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }

      const currentUser = await User.findById(req.user.id);
      if (!currentUser) {
        return res.status(404).json({ message: "Current user not found" });
      }

      // Get all users that match the search query
      const users = await User.find({
        username: { $regex: query, $options: "i" },
        _id: { $ne: currentUser._id }, // Exclude current user
      })
        .select("_id username profile_picture_path friends friendRequests")
        .limit(10);

      // Filter out users who are already friends or have pending requests
      const filteredUsers = users.filter((user) => {
        const isAlreadyFriend = currentUser.friends.includes(user._id);
        const hasPendingRequest =
          currentUser.sentRequests.includes(user._id) ||
          currentUser.friendRequests.includes(user._id);
        return !isAlreadyFriend && !hasPendingRequest;
      });

      // Return only the necessary fields for the filtered users
      const sanitizedUsers = filteredUsers.map((user) => ({
        _id: user._id,
        username: user.username,
        profile_picture_path: user.profile_picture_path,
      }));

      return res.status(200).json({ users: sanitizedUsers });
    } catch (error) {
      console.error("Search users error:", error);
      return res.status(400).json({ message: error.message });
    }
  },
};

module.exports = FriendController;
