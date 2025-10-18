const Post = require("../model/Post");

const postController = {
  // Share a post
  sharePost: async (req, res) => {
    try {
      const { post_id, user_id, username, shared_with } = req.body;

      // Find the original post
      const originalPost = await Post.findById(post_id);
      if (!originalPost) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Create a new shared post
      const sharedPost = new Post({
        description: originalPost.description,
        image_path: originalPost.image_path,
        user_id: originalPost.user_id,
        username: originalPost.username,
        profile_picture_path: originalPost.profile_picture_path,
        isShared: true,
        originalPost: post_id,
        sharedBy: [
          {
            user_id,
            username,
            sharedAt: new Date(),
            shared_with,
          },
        ],
      });

      // Save the shared post
      const savedPost = await sharedPost.save();

      // Add share info to the original post
      originalPost.sharedBy.push({
        user_id,
        username,
        sharedAt: new Date(),
        shared_with,
      });
      await originalPost.save();

      res.status(201).json(savedPost);
    } catch (error) {
      console.error("Error sharing post:", error);
      res.status(400).json({ message: error.message });
    }
  },

  // Delete post
  deletePost: async (req, res) => {
    try {
      const { post_id, user_id } = req.params;
      const post = await Post.findById(post_id);

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Check if user is the post author
      if (post.user_id !== user_id) {
        return res
          .status(403)
          .json({ message: "Not authorized to delete this post" });
      }

      await post.deleteOne();
      res.status(200).json({ message: "Post deleted successfully" });
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(400).json({ message: error.message });
    }
  },

  // Edit post
  editPost: async (req, res) => {
    try {
      const { post_id } = req.params;
      const { description, user_id } = req.body;

      const post = await Post.findById(post_id);

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Check if user is the post author
      if (post.user_id !== user_id) {
        return res
          .status(403)
          .json({ message: "Not authorized to edit this post" });
      }

      post.description = description;
      await post.save();

      res.status(200).json(post);
    } catch (error) {
      console.error("Error editing post:", error);
      res.status(400).json({ message: error.message });
    }
  },

  addPost: async (req, res) => {
    try {
      console.log("Request body:", req.body);
      console.log("Request file:", req.file);

      const { description, user_id, username, profile_picture_path } = req.body;

      // Validate user information
      if (!user_id) {
        return res.status(400).json({ message: "User ID is required" });
      }
      if (!username) {
        return res.status(400).json({ message: "Username is required" });
      }

      const image_path = req.file ? req.file.filename : "";

      // Validate post content
      if (!description?.trim() && !image_path) {
        return res
          .status(400)
          .json({ message: "Post must contain either text or an image" });
      }

      const newPost = new Post({
        description: description?.trim() || "",
        image_path,
        user_id,
        username,
        profile_picture_path: profile_picture_path || "",
        createdAt: new Date(),
      });

      console.log("New post object:", newPost);

      const savedPost = await newPost.save();
      console.log("Saved post:", savedPost);

      res.status(201).json(savedPost);
    } catch (error) {
      console.error("Error adding post:", error);
      res.status(400).json({
        message: error.message || "Failed to create post",
        details: error.stack,
      });
    }
  },
  likeUnLike: async (req, res) => {
    try {
      const { post_id, user_id, username, profile_picture_path } = req.body;
      const post = await Post.findById(post_id);

      const wasLiked = post.like.includes(user_id);
      if (wasLiked) {
        post.like = post.like.filter((id) => id !== user_id);
      } else {
        post.like.push(user_id);

        // Create notification for the post owner when someone likes their post
        // Only create notification if the liker is not the post owner
        if (post.user_id !== user_id) {
          const Notification = require("../model/Notification");
          await new Notification({
            recipientId: post.user_id,
            senderId: user_id,
            senderUsername: username,
            senderProfilePicture: profile_picture_path,
            type: "like",
            postId: post_id,
          }).save();
        }
      }

      await post.save();
      res.status(201).json(post);
    } catch (error) {
      console.error("Error in likeUnLike:", error);
      res.status(400).json({ message: error.message });
    }
  },
  getAllPost: async (req, res) => {
    try {
      const posts = await Post.find().sort("-createdAt");
      const formatPost = [];

      posts.map((post) => {
        const formated = {
          _id: post.id,
          description: post.description,
          image_path: post.image_path,
          user_id: post.user_id,
          profile_picture_path: post.profile_picture_path,
          username: post.username,
          like: post.like.length,
          likes: post.like || [], // Include full likes array
          isShared: post.isShared,
          originalPost: post.originalPost,
          sharedBy: post.sharedBy,
          createdAt: post.createdAt,
        };
        formatPost.push(formated);
      });
      return res.json(formatPost);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  },
  // Search posts by content
  searchPosts: async (req, res) => {
    try {
      console.log("Search query:", req.query);
      const { query } = req.query;
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }

      const posts = await Post.find({
        $or: [
          { description: { $regex: query, $options: "i" } },
          { username: { $regex: query, $options: "i" } },
        ],
      }).sort("-createdAt");

      console.log("Found posts:", posts);

      // Format the posts similar to getAllPost
      const formattedPosts = posts.map((post) => ({
        _id: post._id,
        description: post.description,
        image_path: post.image_path,
        user_id: post.user_id,
        profile_picture_path: post.profile_picture_path,
        username: post.username,
        like: post.like ? post.like.length : 0,
        likes: post.like || [], // Include the full likes array for checking if user liked
        isShared: post.isShared,
        originalPost: post.originalPost,
        sharedBy: post.sharedBy,
        createdAt: post.createdAt,
      }));

      console.log("Formatted posts:", formattedPosts);
      return res.status(200).json({ posts: formattedPosts });
    } catch (error) {
      console.error("Search posts error:", error);
      return res.status(400).json({ message: error.message });
    }
  },
};

module.exports = postController;
