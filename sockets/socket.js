const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Message = require("../models/Message");
const Group = require("../models/Group");

const initSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  // 🔐 AUTH MIDDLEWARE
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) return next(new Error("Not authorized"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      socket.userId = decoded.id;

      next();
    } catch (err) {
      return next(new Error("Not authorized"));
    }
  });

  // 🔌 CONNECTION
  io.on("connection", async (socket) => {
    console.log("User connected:", socket.userId);

    // 🔥 USER JOINS THEIR OWN ROOM (IMPORTANT FIX)
    socket.join(socket.userId);

    // =========================
    // 👥 JOIN GROUP ROOMS
    // =========================
    try {
      const groups = await Group.find({ members: socket.userId });

      groups.forEach((group) => {
        socket.join(group._id.toString());
      });

      console.log(
        "User joined groups:",
        groups.map((g) => g._id.toString())
      );
    } catch (err) {
      console.log("Error joining groups:", err);
    }

    // =========================
    // 💬 1-TO-1 MESSAGE (FIXED)
    // =========================
    socket.on("send_message", async (data) => {
      try {
        const { receiverId, text } = data;

        const message = await Message.create({
          senderId: socket.userId,
          receiverId,
          text,
        });

        // 🔥 SEND TO RECEIVER ROOM
        io.to(receiverId).emit("receive_message", message);

        // 🔥 SEND BACK TO SENDER
        socket.emit("receive_message", message);
      } catch (error) {
        console.log("1-to-1 error:", error);
      }
    });

    // =========================
    // 👥 GROUP MESSAGE (ALREADY CORRECT)
    // =========================
    socket.on("send_group_message", async (data) => {
      try {
        const { groupId, text } = data;

        const message = await Message.create({
          senderId: socket.userId,
          groupId,
          text,
        });

        // 🔥 BROADCAST TO GROUP ROOM
        io.to(groupId).emit("receive_group_message", message);
      } catch (error) {
        console.log("Group message error:", error);
      }
    });

    // =========================
    // 🔌 DISCONNECT
    // =========================
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.userId);
    });
  });

  return io;
};

module.exports = initSocket;