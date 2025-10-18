const mongoose = require("mongoose");

const PostSchema = mongoose.Schema(
  {
    description: {
      type: String,
      default: "",
    },
    image_path: {
      type: String,
      default: "",
    },
    like: {
      type: Array,
      default: [],
    },
    user_id: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    profile_picture_path: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    isShared: {
      type: Boolean,
      default: false,
    },
    originalPost: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'posts',
      default: null
    },
    sharedBy: [{
      user_id: String,
      username: String,
      sharedAt: { type: Date, default: Date.now }
    }],
  },
  { timestamps: true }
);
module.exports = mongoose.model("posts", PostSchema);
