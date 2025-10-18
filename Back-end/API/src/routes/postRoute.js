const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const postController = require("../controller/PostController");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, "../../uploads");
    console.log("Saving file to:", uploadPath);
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      console.log("Creating uploads directory");
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const filename =
      file.fieldname +
      "-" +
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      ext;
    console.log("Generated filename:", filename);
    req.body.image_path = filename;
    cb(null, filename);
  },
});

const fileFilter = (req, file, cb) => {
  // Accept only image files
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Not an image file"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

const router = express.Router();

const SearchController = require("../controller/SearchController");

router.post("/add-post", upload.single("image"), postController.addPost);
router.post("/like-un-like", postController.likeUnLike);
router.get("/get-all-post", postController.getAllPost);
router.get("/search", postController.searchPosts);
router.delete("/:post_id/:user_id", postController.deletePost);
router.put("/:post_id", postController.editPost);
router.post("/share", postController.sharePost);

module.exports = router;
