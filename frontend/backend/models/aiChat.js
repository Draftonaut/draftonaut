const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, default: "" },
    title: { type: String, default: "" },
    html: { type: String, default: "" },
  },
  { _id: false },
);

const aiChatSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true }, // sessionId (e.g., "session_173...")
    promptTitle: { type: String, required: true },
    createdAtLabel: { type: String, default: "" },
    messages: [messageSchema],
  },
  { timestamps: true },
);

// Prevent duplicate sessions for the same user
aiChatSchema.index({ userId: 1, id: 1 }, { unique: true });

module.exports = mongoose.model("AiChat", aiChatSchema);
