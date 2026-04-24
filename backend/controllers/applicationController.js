const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");

// Worker applies to a job
const applyJob = async (req, res) => {
  try {
    const { jobId } = req.body;
    const workerId = req.user.userId; // ✅ fixed

    if (!jobId) return res.status(400).json({ message: "jobId required" });
    if (!mongoose.Types.ObjectId.isValid(jobId)) return res.status(400).json({ message: "Invalid jobId" });

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const existing = await Application.findOne({ jobId, workerId });
    if (existing) return res.status(409).json({ message: "Already applied" });

    const application = await Application.create({ jobId, workerId });

// Notify contractor
const Notification = require("../models/Notification");
const User = require("../models/User");
const worker = await User.findById(workerId).select("name");
await Notification.create({
  userId: job.contractorId,
  messageKey: "notifications.msgApplied",
  messageParams: JSON.stringify({ title: job.title, name: worker?.name || "a worker" }),
  type: "applied",
});

    return res.status(201).json({ success: true, data: application });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Worker gets their own applications
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ workerId: req.user.userId })
      .populate({
  path: "jobId",
  select: "title location wage description contractorId",
  populate: {
    path: "contractorId",
    select: "name mobile profileImage"
  }
})
      .sort({ createdAt: -1 });

    // Debug log
    console.log("JOBS:", JSON.stringify(applications.map(a => a.jobId)));

    return res.status(200).json({ success: true, data: applications });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Contractor gets applicants for a specific job
const getJobApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;

    const applications = await Application.find({ jobId })
      .populate("workerId", "name mobile skill location wages workingHours age profileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: applications });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Contractor accepts or rejects an applicant
const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const application = await Application.findByIdAndUpdate(
  id,
  { status },
  { new: true }
).populate("jobId", "title").populate("workerId", "_id");

    if (!application) return res.status(404).json({ message: "Application not found" });

    // Create notification for worker
const Notification = require("../models/Notification");
console.log("Creating notification for workerId:", application.workerId?._id || application.workerId);
await Notification.create({
  userId: application.workerId?._id || application.workerId,
  messageKey: status === "accepted" ? "notifications.msgAccepted" : "notifications.msgRejected",
  messageParams: JSON.stringify({ title: application.jobId?.title }),
  type: status,
});

    return res.status(200).json({ success: true, data: application });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    if (!["pending", "paid"].includes(paymentStatus)) {
      return res.status(400).json({ message: "Invalid payment status" });
    }

    const application = await Application.findByIdAndUpdate(
      id,
      { paymentStatus },
      { new: true }
    );

    if (!application) return res.status(404).json({ message: "Application not found" });

    return res.status(200).json({ success: true, data: application });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


module.exports = { applyJob, getMyApplications, getJobApplicants, updateApplicationStatus, updatePaymentStatus };