import { useEffect, useState, useRef } from "react";
import { AxiosInstance } from "../axois";
import { formatDistanceToNow } from "date-fns";

interface Notification {
  _id: string;
  senderId: string;
  senderUsername: string;
  senderProfilePicture: string;
  type: "share" | "like" | "comment" | "friend_request";
  postId?: string;
  read: boolean;
  createdAt: string;
}

interface NotificationDropdownProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

const NotificationDropdown = ({
  userId,
  isOpen,
  onClose,
}: NotificationDropdownProps) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const getNotifications = async () => {
    try {
      const response = await AxiosInstance.get(`/notification/user/${userId}`);
      setNotifications(response.data);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const markAsRead = async (notificationIds: string[]) => {
    try {
      await AxiosInstance.post("/notification/mark-read", { notificationIds });
    } catch (error) {
      console.error("Error marking notifications as read:", error);
    }
  };

  useEffect(() => {
    if (isOpen) {
      getNotifications();
      // Mark all unread notifications as read when opening
      const unreadIds = notifications.filter((n) => !n.read).map((n) => n._id);
      if (unreadIds.length > 0) {
        markAsRead(unreadIds);
      }
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  const renderNotificationContent = (notification: Notification) => {
    switch (notification.type) {
      case "share":
        return `shared a post with you`;
      case "like":
        return `liked your post`;
      case "comment":
        return `commented on your post`;
      case "friend_request":
        return `sent you a friend request`;
      default:
        return "interacted with you";
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg max-h-96 overflow-y-auto z-50"
      style={{ top: "100%" }}
    >
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-4 dark:text-white">
          Notifications
        </h3>
        {notifications.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-4">
            No notifications yet
          </p>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`flex items-start p-3 rounded-lg ${
                  !notification.read
                    ? "bg-blue-50 dark:bg-blue-900"
                    : "hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                <img
                  src={notification.senderProfilePicture}
                  alt={notification.senderUsername}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="ml-3 flex-1">
                  <p className="text-sm dark:text-white">
                    <span className="font-semibold">
                      {notification.senderUsername}
                    </span>{" "}
                    {renderNotificationContent(notification)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {formatDistanceToNow(new Date(notification.createdAt), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationDropdown;
