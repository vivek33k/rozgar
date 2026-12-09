const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");

// Worker applies to a job
const applyJob = async (req, res) => {
  try {
    const { jobId } = req.body;
    const workerId = req.user.userId;
    if (req.user.role !== "worker") return res.status(403).json({ message: "Only workers can apply" });

    if (!jobId) return res.status(400).json({ message: "jobId required" });
    if (!mongoose.Types.ObjectId.isValid(jobId)) return res.status(400).json({ message: "Invalid jobId" });

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.status !== "open") return res.status(409).json({ message: "This job is no longer open" });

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
  select: "title location wage description contractorId skill status startDate durationDays",
  populate: {
    path: "contractorId",
    select: "name mobile profileImage"
  }
})
      .sort({ createdAt: -1 })
      .lean();

    // A contractor's number is shared with the worker only once the worker is accepted.
    for (const a of applications) {
      if (a.status !== "accepted" && a.jobId?.contractorId) delete a.jobId.contractorId.mobile;
    }

    return res.status(200).json({ success: true, data: applications });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Contractor gets applicants for a specific job
const getJobApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;
    const ownedJob = await Job.findById(jobId).select("contractorId");
    if (!ownedJob) return res.status(404).json({ message: "Job not found" });
    if (ownedJob.contractorId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const applications = await Application.find({ jobId })
      .populate("workerId", "name mobile skill location wages workingHours age profileImage availableToday")
      .sort({ createdAt: -1 })
      .lean();

    // A worker's number is shared with the contractor only after they accept.
    for (const a of applications) if (a.status !== "accepted" && a.workerId) delete a.workerId.mobile;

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

    const found = await Application.findById(id).populate("jobId", "title contractorId workersNeeded status");
    if (!found) return res.status(404).json({ message: "Application not found" });
    if (found.jobId?.contractorId?.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }
    found.status = status;
    await found.save();
    const application = await found.populate("workerId", "_id");

    // Auto-mark the job as filled once enough workers are accepted
    if (status === "accepted" && found.jobId) {
      const accepted = await Application.countDocuments({ jobId: found.jobId._id, status: "accepted" });
      if (accepted >= (found.jobId.workersNeeded || 1) && found.jobId.status === "open") {
        await Job.findByIdAndUpdate(found.jobId._id, { status: "filled" });
      }
    }

    // Create notification for worker
const Notification = require("../models/Notification");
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

    const application = await Application.findById(id).populate("jobId", "contractorId");
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (application.jobId?.contractorId?.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }
    if (application.status !== "accepted") {
      return res.status(409).json({ message: "Only accepted applications can be marked paid" });
    }
    application.paymentStatus = paymentStatus;
    await application.save();

    return res.status(200).json({ success: true, data: application });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


module.exports = { applyJob, getMyApplications, getJobApplicants, updateApplicationStatus, updatePaymentStatus };