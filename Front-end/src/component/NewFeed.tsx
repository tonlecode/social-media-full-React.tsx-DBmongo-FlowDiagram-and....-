import Girl from "../assets/girl2.jpg";

import { FaHeart } from "react-icons/fa";
import { FaShare } from "react-icons/fa6";
import { FaEllipsisV } from "react-icons/fa";
import { FaCommentAlt } from "react-icons/fa";
import { FaLink } from "react-icons/fa6";
import { FaPencilAlt, FaTrash } from "react-icons/fa";
import { getAuth } from "../redux/slice/authSlice";
import { AxiosInstance } from "../axois";
import { useCallback, useEffect, useState } from "react";
import { getImage } from "../getImage";
import { useAppSelector } from "../redux/hook/hook";
import OnYourMind from "./OnYourMind";
import ShareModal from "./ShareModal";

interface SearchPost {
  _id: string;
  username: string;
  description: string;
  profile_picture_path: string;
  image_path?: string;
  like?: number;
  likes?: string[];
  createdAt?: string;
  isShared?: boolean;
  originalPost?: string;
  sharedBy?: Array<{
    user_id: string;
    username: string;
    sharedAt: string;
  }>;
}

interface Post extends SearchPost {
  user_id: string;
  image_path: string;
  like: number;
  likes: string[];
  createdAt: string;
}

import CommentSection from "./CommentSection";

const NewFeed = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCommentSection, setActiveCommentSection] = useState<
    string | null
  >(null);
  const [editingPost, setEditingPost] = useState<string | null>(null);
  const [editedContent, setEditedContent] = useState("");
  const [showOptions, setShowOptions] = useState<string | null>(null);
  const [sharingPost, setSharingPost] = useState<string | null>(null);
  const { user, searchResults, searchTerm } = useAppSelector(getAuth);

  const getPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await AxiosInstance.get("/post/get-all-post");
      if (response.status === 200) {
        setPosts(response.data);
      }
    } catch (error: any) {
      setError(error.message || "Failed to fetch posts");
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const likePost = async (post_id: string, e: React.MouseEvent) => {
    e.preventDefault(); // Prevent page refresh
    try {
      const data = {
        post_id,
        user_id: user._id,
      };
      const response = await AxiosInstance.post("/post/like-un-like", data);
      if (response.status === 201) {
        // Update the post likes locally to avoid full refresh
        setPosts(
          posts.map((post) => {
            if (post._id === post_id) {
              const isLiked = post.likes?.includes(user._id);
              return {
                ...post,
                like: isLiked ? post.like - 1 : post.like + 1,
                likes: isLiked
                  ? post.likes.filter((id) => id !== user._id)
                  : [...(post.likes || []), user._id],
              };
            }
            return post;
          })
        );
      }
    } catch (error: any) {
      console.error("Error liking post:", error);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!window.confirm("Are you sure you want to delete this post?")) {
      return;
    }

    try {
      const response = await AxiosInstance.delete(
        `/post/${postId}/${user._id}`
      );
      if (response.status === 200) {
        setPosts(posts.filter((post) => post._id !== postId));
        setShowOptions(null);
      }
    } catch (error: any) {
      console.error("Error deleting post:", error);
      setError(error.response?.data?.message || "Failed to delete post");
    }
  };

  const handleEdit = async (postId: string) => {
    try {
      if (!editedContent.trim()) {
        return;
      }

      const response = await AxiosInstance.put(`/post/${postId}`, {
        description: editedContent,
        user_id: user._id,
      });

      if (response.status === 200) {
        setPosts(
          posts.map((post) =>
            post._id === postId ? { ...post, description: editedContent } : post
          )
        );
        setEditingPost(null);
        setEditedContent("");
        setShowOptions(null);
      }
    } catch (error: any) {
      console.error("Error editing post:", error);
      setError(error.response?.data?.message || "Failed to edit post");
    }
  };

  useEffect(() => {
    getPosts();
  }, [getPosts]);

  // If there's a search term, show search results (even if empty)
  // If no search term, show all posts
  const postsToDisplay =
    searchTerm && searchResults?.posts
      ? (searchResults.posts as Post[])
      : posts;

  console.log("Posts to display:", postsToDisplay);

  return (
    <div className="space-y-5">
      <OnYourMind onPostAdded={getPosts} />

      <h2 className="text-xl font-bold mb-4 dark:text-white">
        {searchTerm ? "Search Results" : "Recent Posts"}
      </h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg">
          {error}
        </div>
      )}

      {searchTerm && (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
          <h2 className="text-lg font-semibold dark:text-white">
            {searchTerm ? "Search Results" : "Recent Posts"}
          </h2>
        </div>
      )}

      {loading ? (
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
        </div>
      ) : (
        postsToDisplay.map((post: Post) => (
          <div
            key={post._id}
            className="bg-white dark:bg-gray-800 p-5 rounded-lg"
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <img
                  src={getImage(post.profile_picture_path) || Girl}
                  className="h-10 w-10 rounded-full object-cover"
                  alt={`${post.username}'s profile`}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = Girl; // Fallback image
                  }}
                />
                <div className="ml-5">
                  <h2 className="dark:text-gray-200 text-gray-800 font-medium">
                    {post.username}
                    {post.isShared && post.sharedBy && post.sharedBy[0] && (
                      <span className="text-sm text-gray-500 ml-2">
                        • shared by {post.sharedBy[0].username}
                      </span>
                    )}
                  </h2>
                  {post.createdAt && (
                    <p className="text-sm text-gray-500">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
              {post.user_id === user._id && (
                <div className="relative">
                  <button
                    onClick={() =>
                      setShowOptions(showOptions === post._id ? null : post._id)
                    }
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                  >
                    <FaEllipsisV className="text-gray-500 dark:text-gray-400" />
                  </button>

                  {/* Options Menu */}
                  {showOptions === post._id && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-10">
                      <button
                        onClick={() => {
                          setEditingPost(post._id);
                          setEditedContent(post.description);
                          setShowOptions(null);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-gray-700 dark:text-gray-200"
                      >
                        <FaPencilAlt className="mr-2" /> Edit Post
                      </button>
                      <button
                        onClick={() => handleDelete(post._id)}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-red-500"
                      >
                        <FaTrash className="mr-2" /> Delete Post
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {editingPost === post._id ? (
              <div className="mt-3">
                <textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  rows={3}
                />
                <div className="mt-2 flex justify-end space-x-2">
                  <button
                    onClick={() => {
                      setEditingPost(null);
                      setEditedContent("");
                    }}
                    className="px-4 py-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleEdit(post._id)}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              post.description && (
                <p className="mt-3 text-gray-800 dark:text-gray-200">
                  {post.description}
                </p>
              )
            )}

            {post.image_path && (
              <div className="mt-3 relative">
                <img
                  src={getImage(post.image_path)}
                  className="rounded-lg w-full object-cover max-h-[32rem]"
                  alt="Post content"
                  onError={(e) => {
                    console.error("Failed to load image:", post.image_path);
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none"; // Hide broken image
                  }}
                  onLoad={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "block"; // Show successful image
                  }}
                />
              </div>
            )}

            {!searchTerm && (
              <div className="flex mt-5 items-center justify-between">
                <div className="flex items-center">
                  <button
                    onClick={(e) => likePost(post._id, e)}
                    className={`flex items-center transition-colors ${
                      post.likes?.includes(user._id)
                        ? "text-red-500"
                        : "hover:text-red-500"
                    }`}
                  >
                    <FaHeart className="text-lg" />
                    <span className="ml-2">Like</span>
                  </button>
                  {post.like && post.like > 0 && (
                    <span className="ml-2 text-sm text-gray-500">
                      {post.like} {post.like === 1 ? "Like" : "Likes"}
                    </span>
                  )}
                </div>

                <button
                  onClick={() =>
                    setActiveCommentSection(
                      activeCommentSection === post._id ? null : post._id
                    )
                  }
                  className={`flex items-center transition-colors ${
                    activeCommentSection === post._id
                      ? "text-blue-500"
                      : "hover:text-blue-500"
                  }`}
                >
                  <FaCommentAlt className="text-lg" />
                  <span className="ml-2">Comment</span>
                </button>

                <button
                  onClick={() => setSharingPost(post._id)}
                  className="flex items-center hover:text-purple-500 transition-colors"
                >
                  <FaShare className="text-lg" />
                  <span className="ml-2">Share</span>
                </button>
              </div>
            )}

            {/* Share Modal */}
            {sharingPost === post._id && (
              <ShareModal
                postId={post._id}
                userId={user._id}
                username={user.username}
                onClose={() => setSharingPost(null)}
                onShare={getPosts}
              />
            )}

            {/* Comment Section */}
            {activeCommentSection === post._id && (
              <CommentSection post_id={post._id} />
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default NewFeed;
