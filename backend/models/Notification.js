const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  message: {
    type: String,
  },
  messageKey: {
    type: String,
  },
  messageParams: {
    type: String,
  },
  read: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    enum: ["accepted", "rejected", "applied"],
  },
}, { timestamps: true });

module.exports = mongoose.model("Notification", notificationSchema);