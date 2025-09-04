const express = require("express");
const router = express.Router();
const Outage = require("../models/Outage");
const User = require("../models/User");
const Reward = require("../models/Reward");
const twilio = require("twilio");

const TWILIO_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_FROM = process.env.TWILIO_FROM;
const smsClient = (TWILIO_SID && TWILIO_TOKEN) ? twilio(TWILIO_SID, TWILIO_TOKEN) : null;

// GET /api/outages
router.get("/outages", async (_req, res) => {
  const items = await Outage.find().sort({ createdAt: -1 });
  res.json(items);
});

// POST /api/report
router.post("/report", async (req, res) => {
  try {
    const { suburb, issue, phone, userId } = req.body;
    if (!suburb || !issue) return res.status(400).json({ error: "suburb and issue required" });
    const doc = await Outage.create({ suburb, issue, phone });
    // Award reward: +5 points for reporting
    let awarded = null;
    try {
      let user = null;
      if (userId) user = await User.findById(userId);
      else if (phone) user = await User.findOne({ phone });
      if (user) {
        user.points = (user.points || 0) + 5;
        await user.save();
        awarded = await Reward.create({ userId: user._id, phone: user.phone, points: 5, reason: "Reported outage" });
      } else if (phone) {
        // store reward record without user
        awarded = await Reward.create({ phone, points: 5, reason: "Reported outage" });
      }
    } catch (e) { console.error("reward err", e.message); }

    // send SMS
    if (smsClient && phone) {
      try {
        await smsClient.messages.create({
          body: `Telkom has received your outage report for ${doc.suburb}. We are working on it.`,
          from: TWILIO_FROM,
          to: phone
        });
      } catch (e) { console.error("sms err", e.message); }
    }

    res.status(201).json({ outage: doc, reward: awarded });
  } catch (err) {
    console.error("POST /report error:", err);
    res.status(500).json({ error: "Failed to create report" });
  }
});

// PATCH /api/outages/:id/status
router.patch("/outages/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: "status required" });
    const updated = await Outage.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ error: "not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update" });
  }
});

module.exports = router;
