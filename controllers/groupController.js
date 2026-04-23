const Group = require("../models/Group");

// Create group
exports.createGroup = async (req, res) => {
  try {
    const { name, members } = req.body;

    const group = await Group.create({
      name,
      members: [...members, req.user._id], // include creator
      admin: req.user._id
    });

    res.status(201).json(group);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all groups of logged-in user
exports.getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({
      members: req.user._id
    });

    res.json(groups);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add members to group (admin only)
exports.addMembers = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { members } = req.body; // array of userIds

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // 🔐 Check admin
    if (group.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only admin can add members" });
    }

    // ✅ Add new members (avoid duplicates)
    const newMembers = members.filter(
      (member) =>
        !group.members.map((id) => id.toString()).includes(member)
    );

    group.members.push(...newMembers);

    await group.save();

    res.json(group);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};