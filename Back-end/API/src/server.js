const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const multer = require("multer");
const connectDB = require("./db");

const authRoute = require("./routes/authRoute");
const friendRoute = require("./routes/friendRoute");
const postRoute = require("./routes/postRoute");

dotenv.config();

const app = express();

// Connect to MongoDB
connectDB();

// import Middleware
const authMidleware = require("./middleware/authMiddleware");

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173", // Vite's default port
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Configure uploads directory
const uploadsPath = path.join(__dirname, "../uploads");
console.log("Serving uploads from:", uploadsPath);
app.use("/uploads", express.static(uploadsPath));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err);
  if (err instanceof multer.MulterError) {
    return res
      .status(400)
      .json({ message: `File upload error: ${err.message}` });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }
  res.status(500).json({ message: err.message || "Internal server error" });
});

//route
app.use("/auth", authRoute);
app.use("/friend", authMidleware, friendRoute);
app.use("/post", authMidleware, postRoute);
app.use("/comments", authMidleware, require("./routes/commentRoute"));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("Server is running port = " + PORT);
});
