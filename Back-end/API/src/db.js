const mongoose = require("mongoose");

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connect DB success");
  } catch (err) {
    console.error("❌ Connect DB failed:", err.message);
    process.exit(1); //note
  }
}

module.exports = connectDB;
