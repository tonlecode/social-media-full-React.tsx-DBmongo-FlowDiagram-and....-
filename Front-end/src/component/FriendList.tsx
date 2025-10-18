import { useEffect, useState } from "react";
import { base_url } from "../base_url";
import { AxiosInstance } from "../axois";
import { useAppSelector, useAppDispatch } from "../redux/hook/hook";
import {
  getAuth,
  clearSearch,
  setSearchResults,
  setSearchTerm,
} from "../redux/slice/authSlice";
import { IoMdSearch } from "react-icons/io";
import { BsPersonPlusFill, BsPersonDashFill } from "react-icons/bs";
import FriendRequests from "./FriendRequests";

interface Friend {
  _id: string;
  username: string;
  profile_picture_path: string;
  mutual_friends_count?: number;
}

const FriendList = () => {
  const { user, searchTerm, searchResults } = useAppSelector(getAuth);
  const dispatch = useAppDispatch();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [localSearchResults, setLocalSearchResults] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const getFriends = async () => {
    try {
      setLoading(true);
      const response = await AxiosInstance.get(
        `/friend/get-friends/${user?._id}`
      );
      if (response.status === 200) {
        setFriends(response.data.friends || []);
      }
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to fetch friends");
      console.error("Error fetching friends:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setLocalSearchResults([]);
      dispatch(setSearchResults({ users: [], posts: [] }));
      return;
    }

    try {
      setSearchLoading(true);
      setError(""); // Clear any previous errors
      const response = await AxiosInstance.get(
        `/friend/search-users?query=${query}`
      );
      if (response.status === 200) {
        const users = response.data.users;
        setLocalSearchResults(users);
        dispatch(
          setSearchResults({ users, posts: searchResults?.posts || [] })
        );
      }
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to search users");
      console.error("Error searching users:", error);
      // Keep the previous results if there's an error
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSendFriendRequest = async (recipientId: string) => {
    try {
      setError("");
      setSuccessMessage("");
      const response = await AxiosInstance.post("/friend/send-request", {
        requesterId: user._id,
        recipientId,
      });

      if (response.status === 200) {
        // Remove from search results
        const updatedUsers = searchResults.users.filter(
          (user: Friend) => user._id !== recipientId
        );
        setLocalSearchResults(updatedUsers);
        dispatch(
          setSearchResults({ users: updatedUsers, posts: searchResults.posts })
        );
        setSuccessMessage("Friend request sent successfully!");
        // Clear success message after 3 seconds
        setTimeout(() => setSuccessMessage(""), 3000);
      }
    } catch (error: any) {
      setError(
        error.response?.data?.message || "Failed to send friend request"
      );
      console.error("Error sending friend request:", error);
    }
  };

  const handleRemoveFriend = async (friendId: string) => {
    try {
      const response = await AxiosInstance.post("/friend/remove-friend", {
        userId: user._id,
        friendId,
      });

      if (response.status === 200) {
        getFriends(); // Refresh friends list
      }
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to remove friend");
      console.error("Error removing friend:", error);
    }
  };

  useEffect(() => {
    getFriends();
  }, [user._id]);

  // Use global search term with debounce
  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      if (searchTerm) {
        searchUsers(searchTerm);
      } else {
        setLocalSearchResults([]);
        dispatch(clearSearch());
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(debounceTimeout);
  }, [searchTerm]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-5 mt-5">
      <div className="mb-6">
       

        {error && <div className="mt-2 text-red-500 text-sm">{error}</div>}

        {successMessage && (
          <div className="mt-2 text-green-500 text-sm">{successMessage}</div>
        )}

        {searchLoading && (
          <div className="mt-2 text-center text-gray-500">Searching...</div>
        )}

        {searchTerm && searchResults.users?.length > 0 && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold mb-2 dark:text-white">
              Search Results
            </h3>
            {searchResults.users.map((user: Friend) => (
              <div
                key={user._id}
                className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg"
              >
                <div className="flex items-center">
                  <img
                    src={`${base_url}/uploads/${user.profile_picture_path}`}
                    alt={user.username}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <span className="ml-3 dark:text-white">{user.username}</span>
                </div>
                <button
                  onClick={() => handleSendFriendRequest(user._id)}
                  className="flex items-center px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  <BsPersonPlusFill className="mr-1" /> Send Request
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <FriendRequests onRequestHandled={getFriends} />

      <h2 className="text-xl font-bold mb-4 dark:text-white">Friends</h2>
      {loading ? (
        <div className="text-center text-gray-500">Loading friends...</div>
      ) : friends.length === 0 ? (
        <div className="text-center text-gray-500 dark:text-gray-400">
          No friends yet. Try searching for users above!
        </div>
      ) : (
        <div className="space-y-3">
          {friends.map((friend: Friend) => (
            <div
              key={friend._id}
              className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg"
            >
              <div className="flex items-center">
                <div className="relative">
                  <img
                    src={`${base_url}/uploads/${friend.profile_picture_path}`}
                    alt={friend.username}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div className="bg-green-500 h-3 w-3 rounded-full absolute bottom-0 right-0"></div>
                </div>
                <div className="ml-3">
                  <p className="font-medium dark:text-white">
                    {friend.username}
                  </p>
                  {friend.mutual_friends_count && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {friend.mutual_friends_count} mutual friends
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleRemoveFriend(friend._id)}
                className="flex items-center px-3 py-1 text-red-500 hover:text-red-600"
              >
                <BsPersonDashFill className="mr-1" /> Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FriendList;
