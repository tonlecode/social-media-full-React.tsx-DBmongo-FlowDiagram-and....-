const Comment = require("../model/Comment");

const CommentController = {
  // Add a comment to a post
  addComment: async (req, res) => {
    try {
      const { post_id, user_id, username, profile_picture_path, content } =
        req.body;

      if (!content?.trim()) {
        return res.status(400).json({ message: "Comment content is required" });
      }

      const newComment = new Comment({
        post_id,
        user_id,
        username,
        profile_picture_path,
        content: content.trim(),
      });

      const savedComment = await newComment.save();
      res.status(201).json(savedComment);
    } catch (error) {
      console.error("Error adding comment:", error);
      res.status(400).json({ message: error.message });
    }
  },

  // Get all comments for a post
  getComments: async (req, res) => {
    try {
      const { post_id } = req.params;
      const comments = await Comment.find({ post_id }).sort("-createdAt");
      res.status(200).json(comments);
    } catch (error) {
      console.error("Error getting comments:", error);
      res.status(400).json({ message: error.message });
    }
  },

  // Delete a comment
  deleteComment: async (req, res) => {
    try {
      const { comment_id, user_id } = req.params;
      const comment = await Comment.findById(comment_id);

      if (!comment) {
        return res.status(404).json({ message: "Comment not found" });
      }

      // Check if the user is the comment author
      if (comment.user_id !== user_id) {
        return res
          .status(403)
          .json({ message: "Not authorized to delete this comment" });
      }

      await comment.deleteOne();
      res.status(200).json({ message: "Comment deleted successfully" });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(400).json({ message: error.message });
    }
  },
};

module.exports = CommentController;
