const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // for 1-to-1
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    // for group chat
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group"
    },

    text: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);