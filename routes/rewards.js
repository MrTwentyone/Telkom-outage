const express = require("express");
const router = express.Router();
const Reward = require("../models/Reward");
const User = require("../models/User");
const auth = require("../middleware/auth");

// GET /api/rewards/:userId
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const rewards = await Reward.find({ userId }).sort({ createdAt: -1 });
    res.json(rewards);
  } catch (err) { res.status(500).json({ error: "failed" }); }
});

// POST /api/rewards/redeem { userId, points }
router.post("/redeem", auth, async (req, res) => {
  try {
    const { points } = req.body;
    const user = req.user;
    if (user.points < points) return res.status(400).json({ error: "insufficient points" });
    user.points -= points;
    await user.save();
    await Reward.create({ userId: user._id, phone: user.phone, points: -points, reason: "Redeemed" });
    res.json({ ok: true, points: user.points });
  } catch (err) { res.status(500).json({ error: "failed" }); }
});

module.exports = router;
