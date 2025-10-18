import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { AxiosInstance } from "../axois";
import { RootState } from "../redux/store";
import { getImage } from "../getImage";

interface FriendRequest {
  _id: string;
  username: string;
  profile_picture_path: string;
}

interface FriendRequestsProps {
  onRequestHandled?: () => void;
}

const FriendRequests: React.FC<FriendRequestsProps> = ({
  onRequestHandled,
}) => {
  const [receivedRequests, setReceivedRequests] = useState<FriendRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const user = useSelector((state: RootState) => state.auth.user);

  const fetchFriendRequests = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await AxiosInstance.get(
        `/friend/get-friend-requests/${user?._id}`
      );
      setReceivedRequests(response.data.receivedRequests);
      setSentRequests(response.data.sentRequests);
    } catch (err) {
      setError("Failed to fetch friend requests");
      console.error("Error fetching friend requests:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async (requesterId: string) => {
    try {
      setError("");
      setSuccessMessage("");
      await AxiosInstance.post("/friend/accept-request", {
        requesterId,
        recipientId: user?._id,
      });
      setSuccessMessage("Friend request accepted!");
      setTimeout(() => setSuccessMessage(""), 3000);
      fetchFriendRequests();
      onRequestHandled?.();
    } catch (err) {
      setError("Failed to accept friend request");
      console.error("Error accepting friend request:", err);
    }
  };

  const handleRejectRequest = async (requesterId: string) => {
    try {
      setError("");
      setSuccessMessage("");
      await AxiosInstance.post("/friend/reject-request", {
        requesterId,
        recipientId: user?._id,
      });
      setSuccessMessage("Friend request rejected");
      setTimeout(() => setSuccessMessage(""), 3000);
      fetchFriendRequests();
      onRequestHandled?.();
    } catch (err) {
      setError("Failed to reject friend request");
      console.error("Error rejecting friend request:", err);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchFriendRequests();
    }
  }, [user?._id]);

  if (loading) {
    return <div className="p-4">Loading friend requests...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">{error}</div>;
  }

  return (
    <div className="p-4">
    

      {/* Received Requests */}
      {receivedRequests.length > 0 && (
        <div className="mb-6">
          <h3 className="text-md font-medium mb-2">Received Requests</h3>
          <div className="space-y-3">
            {receivedRequests.map((request) => (
              <div
                key={request._id}
                className="flex items-center justify-between bg-white p-3 rounded-lg shadow"
              >
                <div className="flex items-center space-x-3">
                  <img
                    src={getImage(request.profile_picture_path)}
                    alt={request.username}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <span className="font-medium">{request.username}</span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleAcceptRequest(request._id)}
                    className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleRejectRequest(request._id)}
                    className="px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sent Requests */}
      {sentRequests.length > 0 && (
        <div>
          <h3 className="text-md font-medium mb-2">Sent Requests</h3>
          <div className="space-y-3">
            {sentRequests.map((request) => (
              <div
                key={request._id}
                className="flex items-center space-x-3 bg-white p-3 rounded-lg shadow"
              >
                <img
                  src={getImage(request.profile_picture_path)}
                  alt={request.username}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <span className="font-medium">{request.username}</span>
                <span className="text-gray-500 text-sm">(Pending)</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && <div className="p-4 text-red-500">{error}</div>}

      {successMessage && (
        <div className="p-4 text-green-500">{successMessage}</div>
      )}

      {receivedRequests.length === 0 &&
        sentRequests.length === 0 &&
        !loading &&
        !error &&
        !successMessage && (
          <p className="text-gray-500">No friend requests at the moment.</p>
        )}
    </div>
  );
};

export default FriendRequests;
