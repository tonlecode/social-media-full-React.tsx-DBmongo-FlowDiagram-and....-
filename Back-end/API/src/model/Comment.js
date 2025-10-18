const mongoose = require("mongoose");

const CommentSchema = mongoose.Schema(
  {
    post_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "posts",
      required: true,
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
    content: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("comments", CommentSchema);
