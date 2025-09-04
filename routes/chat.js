const express = require("express");
const router = express.Router();
const { handleMessage, parseReport } = require("../chatbot/bot");
const Chat = require("../models/Chat");
const Outage = require("../models/Outage");

// POST /api/chat { message, sessionId?, userId? }
router.post("/", async (req, res) => {
  try {
    const { message = "", sessionId = "anon", userId } = req.body;
    if (!message) return res.status(400).json({ error: "message required" });

    // save user message
    await Chat.create({ sessionId, role: "user", message });

    // handle via bot
    const result = await handleMessage(message);

    // special flow: if bot returned intent "report_confirm" and user said YES, create outage
    if (result.intent === "report_confirm") {
      // If parsed details exist and user confirms by saying "yes" in a follow-up, front-end should call /api/chat with message "confirm report" or call /api/report
      // For simplicity: if the message already included suburb & phone we ask confirm. The next message "yes" will be handled here
    }

    // save bot reply
    await Chat.create({ sessionId, role: "bot", message: result.reply });

    res.json({ reply: result.reply, intent: result.intent, parsed: result.parsed || null });
  } catch (err) {
    console.error("chat route err", err.message);
    res.status(500).json({ error: "chat failed" });
  }
});

module.exports = router;
