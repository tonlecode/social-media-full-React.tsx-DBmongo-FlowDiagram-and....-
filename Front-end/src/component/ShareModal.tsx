import { useEffect, useState } from "react";
import { FaTimes, FaCheck } from "react-icons/fa";
import { AxiosInstance } from "../axois";

interface Friend {
  _id: string;
  username: string;
  profile_picture_path: string;
}

interface ShareModalProps {
  postId: string;
  userId: string;
  username: string;
  onClose: () => void;
  onShare: () => void;
}

const ShareModal = ({
  postId,
  userId,
  username,
  onClose,
  onShare,
}: ShareModalProps) => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedFriends, setSelectedFriends] = useState<Set<string>>(
    new Set()
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFriends = async () => {
      try {
        const response = await AxiosInstance.get(
          `/friend/get-friends-for-sharing/${userId}`
        );
        setFriends(response.data.friends);
      } catch (error) {
        console.error("Error fetching friends:", error);
      }
    };

    fetchFriends();
  }, [userId]);

  const toggleFriend = (friendId: string) => {
    setSelectedFriends((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(friendId)) {
        newSet.delete(friendId);
      } else {
        newSet.add(friendId);
      }
      return newSet;
    });
  };

  const handleShare = async () => {
    try {
      setLoading(true);
      await Promise.all(
        Array.from(selectedFriends).map((friendId) =>
          AxiosInstance.post("/post/share", {
            post_id: postId,
            user_id: userId,
            username,
            shared_with: friendId,
          })
        )
      );
      onShare();
      onClose();
    } catch (error) {
      console.error("Error sharing post:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <FaTimes />
        </button>

        <h2 className="text-xl font-semibold mb-4 dark:text-white">
          Share Post
        </h2>

        <div className="mb-6 max-h-60 overflow-y-auto">
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Select friends to share this post with:
          </p>
          <div className="space-y-2">
            {friends.map((friend) => (
              <div
                key={friend._id}
                onClick={() => toggleFriend(friend._id)}
                className={`flex items-center p-2 rounded-lg cursor-pointer transition-colors ${
                  selectedFriends.has(friend._id)
                    ? "bg-blue-50 dark:bg-blue-900"
                    : "hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                <div className="flex items-center flex-1">
                  <img
                    src={friend.profile_picture_path}
                    alt={friend.username}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <span className="ml-3 text-gray-800 dark:text-gray-200">
                    {friend.username}
                  </span>
                </div>
                {selectedFriends.has(friend._id) && (
                  <FaCheck className="text-blue-500" />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handleShare}
            disabled={selectedFriends.size === 0 || loading}
            className={`px-4 py-2 text-white rounded-lg ${
              selectedFriends.size === 0 || loading
                ? "bg-blue-300 cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            {loading ? "Sharing..." : "Share Now"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
