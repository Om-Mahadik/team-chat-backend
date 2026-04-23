const express = require("express");
const router = express.Router();
const { getMessages, getGroupMessages } = require("../controllers/messageController");
const protect = require("../middleware/authMiddleware");

router.get("/:userId", protect, getMessages);
router.get("/group/:groupId", protect, getGroupMessages);

module.exports = router;