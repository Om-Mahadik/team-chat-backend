const User = require("../models/User");
const Message = require("../models/Message");

// GET ALL USERS (except current user)
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({
      _id: { $ne: req.user._id }
    }).select("-password");

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.getChatUsers = async (req, res) => {
  try {
    const myId = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: myId },
        { receiverId: myId }
      ]
    });

    const userIds = new Set();

    messages.forEach((msg) => {
      if (!msg) return;

      const sender = msg.senderId ? msg.senderId.toString() : null;
      const receiver = msg.receiverId ? msg.receiverId.toString() : null;

      if (sender && sender !== myId.toString()) {
        userIds.add(sender);
      }

      if (receiver && receiver !== myId.toString()) {
        userIds.add(receiver);
      }
    });

    const users = await User.find({
      _id: { $in: Array.from(userIds) }
    }).select("-password");

    res.json(users);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
};