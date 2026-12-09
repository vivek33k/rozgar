const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  mobile: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["worker", "contractor"], required: true },

  // Common
  name: { type: String },
  age: { type: Number },

  // Worker only
  workingHours: { type: String },
  wages: { type: String },
  skill: { type: String },
  location: { type: String },
  availableToday: { type: Boolean, default: true },

  // Profile completion flag
  profileComplete: { type: Boolean, default: false },
  profileImage: { type: String, default: null },

  // Forgot password OTP
  resetOtp: { type: String, default: null },
  resetOtpExpiry: { type: Date, default: null },

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);