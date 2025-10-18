const express = require("express");
const router = express.Router();
const CommentController = require("../controller/CommentController");

// Add a comment to a post
router.post("/add", CommentController.addComment);

// Get all comments for a post
router.get("/:post_id", CommentController.getComments);

// Delete a comment
router.delete("/:comment_id/:user_id", CommentController.deleteComment);

module.exports = router;
