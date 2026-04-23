const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { getUsers, getChatUsers } = require("../controllers/userController");

router.get("/", protect, getUsers);
router.get("/chats", protect, getChatUsers);

module.exports = router;