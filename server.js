require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const authRoutes = require("./routes/auth");
const outageRoutes = require("./routes/outages");
const chatRoutes = require("./routes/chat");
const rewardRoutes = require("./routes/rewards");

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(rateLimit({ windowMs: 60*1000, max: 200 }));

const MONGO_URI = process.env.MONGO_URI || "";
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err.message));

app.use("/api/auth", authRoutes);
app.use("/api", outageRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/rewards", rewardRoutes);

app.get("/health", (_req, res) => res.json({ ok: true }));

// serve frontend in production (optional)
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "..", "frontend", "build")));
  app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "..", "frontend", "build", "index.html")));
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ API listening on http://localhost:${PORT}`));
