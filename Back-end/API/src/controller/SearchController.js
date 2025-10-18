const Post = require("../model/Post");
const User = require("../model/User");

const SearchController = {
  searchPosts: async (req, res) => {
    try {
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

      const formattedPosts = posts.map((post) => ({
        _id: post._id,
        description: post.description,
        username: post.username,
        profile_picture_path: post.profile_picture_path,
      }));

      return res.status(200).json(formattedPosts);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  },
};

module.exports = SearchController;
