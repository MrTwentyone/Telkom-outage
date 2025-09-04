const mongoose = require("mongoose");

const ChatSchema = new mongoose.Schema({
  sessionId: { type: String, default: "anon" },
  role: { type: String, enum: ["user","bot"], required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Chat", ChatSchema);
