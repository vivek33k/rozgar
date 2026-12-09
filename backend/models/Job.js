const mongoose = require('mongoose');
const jobSchema = new mongoose.Schema({
  contractorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: { type: String, required: true },
  description: { type: String },
  wage: { type: Number, required: true },
  location: { type: String, required: true },
  skill: { type: String, default: "labour" },
  workersNeeded: { type: Number, default: 1, min: 1, max: 500 },
  startDate: { type: Date, default: null },
  durationDays: { type: Number, default: 1, min: 1, max: 365 },
  status: {
    type: String,
    enum: ["open", "filled", "closed"],
    default: "open",
  },
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);