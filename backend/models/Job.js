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
  status: {
    type: String,
    enum: ["open", "closed"],
    default: "open",
  },
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);