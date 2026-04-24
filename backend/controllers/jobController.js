const Job = require('../models/Job');

const createJob = async (req, res) => {
  try {
    const { title, description, wage, location } = req.body;
    const contractorId = req.user.userId; // ✅ fixed

    const job = new Job({
      contractorId,
      title,
      description,
      wage,
      location,
    });

    await job.save();

    return res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: job,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error. Could not create job.',
      error: error.message,
    });
  }
};

const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ contractorId: req.user.userId }) // ✅ fixed
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};
const editJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.contractorId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const updated = await Job.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true }
    );

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.contractorId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Job.findByIdAndDelete(req.params.id);

    return res.status(200).json({ success: true, message: "Job deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
const toggleJobStatus = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.contractorId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    job.status = job.status === "open" ? "closed" : "open";
    await job.save();

    return res.status(200).json({ success: true, data: job });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
module.exports = { createJob, getJobs, getMyJobs, deleteJob, editJob, toggleJobStatus };