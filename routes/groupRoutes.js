const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");

const {
  createGroup,
  getMyGroups,
  addMembers
} = require("../controllers/groupController");

router.post("/", protect, createGroup);
router.get("/", protect, getMyGroups);
router.put("/:groupId/add-members", protect, addMembers);


module.exports = router;