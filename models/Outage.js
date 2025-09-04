const mongoose = require("mongoose");

const OutageSchema = new mongoose.Schema({
  suburb: { type: String, required: true, trim: true },
  issue: { type: String, required: true, trim: true },
  phone: { type: String, trim: true },
  status: { type: String, default: "Pending", enum: ["Pending","Investigating","Resolved"] },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Outage", OutageSchema);
