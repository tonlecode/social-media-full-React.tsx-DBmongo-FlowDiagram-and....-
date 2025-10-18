import { useState, useEffect } from "react";
import { AxiosInstance } from "../axois";
import { base_url } from "../base_url";
import { useAppSelector } from "../redux/hook/hook";
import { getAuth } from "../redux/slice/authSlice";
import { FaTrash } from "react-icons/fa";

interface Comment {
  _id: string;
  user_id: string;
  username: string;
  profile_picture_path: string;
  content: string;
  createdAt: string;
}

interface CommentSectionProps {
  post_id: string;
}

const CommentSection = ({ post_id }: CommentSectionProps) => {
  const { user } = useAppSelector(getAuth);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchComments = async () => {
    try {
      const response = await AxiosInstance.get(`/comments/${post_id}`);
      setComments(response.data);
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [post_id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setLoading(true);
      setError("");
      const response = await AxiosInstance.post("/comments/add", {
        post_id,
        user_id: user._id,
        username: user.username,
        profile_picture_path: user.profile_picture_path,
        content: newComment,
      });

      if (response.status === 201) {
        setComments([response.data, ...comments]);
        setNewComment("");
      }
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to add comment");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (comment_id: string) => {
    try {
      await AxiosInstance.delete(`/comments/${comment_id}/${user._id}`);
      setComments(comments.filter((comment) => comment._id !== comment_id));
    } catch (error: any) {
      console.error("Error deleting comment:", error);
    }
  };

  return (
    <div className="mt-4">
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="flex">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 px-4 py-2 border rounded-l-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-500 text-white rounded-r-lg hover:bg-blue-600 disabled:bg-blue-300"
            disabled={loading}
          >
            Post
          </button>
        </div>
        {error && <p className="mt-2 text-red-500 text-sm">{error}</p>}
      </form>

      <div className="space-y-4">
        {comments.map((comment) => (
          <div
            key={comment._id}
            className="flex items-start space-x-3 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg"
          >
            <img
              src={`${base_url}/uploads/${comment.profile_picture_path}`}
              alt={comment.username}
              className="w-8 h-8 rounded-full object-cover"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold dark:text-white">
                  {comment.username}
                </h4>
                {user._id === comment.user_id && (
                  <button
                    onClick={() => handleDelete(comment._id)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <FaTrash className="text-sm" />
                  </button>
                )}
              </div>
              <p className="text-gray-600 dark:text-gray-300">
                {comment.content}
              </p>
              <span className="text-xs text-gray-500">
                {new Date(comment.createdAt).toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommentSection;
