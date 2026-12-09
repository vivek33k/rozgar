const Job = require('../models/Job');
const Application = require('../models/Application');

// Only these fields may be set by a client; everything else is ignored.
const pickJobFields = (body) => {
  const out = {};
  for (const k of ["title", "description", "wage", "location", "skill", "workersNeeded", "startDate", "durationDays"]) {
    if (body[k] !== undefined) out[k] = body[k];
  }
  return out;
};

const createJob = async (req, res) => {
  try {
    if (req.user.role !== "contractor") {
      return res.status(403).json({ success: false, message: "Only contractors can post jobs" });
    }
    const contractorId = req.user.userId;
    const fields = pickJobFields(req.body);
    if (!fields.title || !fields.wage || !fields.location) {
      return res.status(400).json({ success: false, message: "Title, wage and location are required" });
    }

    const job = new Job({ contractorId, ...fields });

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
    const { skill, location, q } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 50);
    const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const filter = { status: "open" };
    if (skill && skill !== "all") filter.skill = String(skill);
    if (location) filter.location = new RegExp(esc(location), "i");
    if (q) filter.$or = [{ title: new RegExp(esc(q), "i") }, { description: new RegExp(esc(q), "i") }];

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .sort(req.query.sort === "wage" ? { wage: -1, createdAt: -1 } : { createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("contractorId", "name profileImage"),
      Job.countDocuments(filter),
    ]);
    return res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page,
      hasMore: page * limit < total,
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
    const jobs = await Job.find({ contractorId: req.user.userId }).sort({ createdAt: -1 }).lean();

    const counts = await Application.aggregate([
      { $match: { jobId: { $in: jobs.map((j) => j._id) } } },
      { $group: { _id: { jobId: "$jobId", status: "$status" }, n: { $sum: 1 } } },
    ]);
    const byJob = {};
    for (const c of counts) {
      byJob[c._id.jobId] = byJob[c._id.jobId] || { applied: 0, accepted: 0, rejected: 0 };
      byJob[c._id.jobId][c._id.status] = c.n;
    }
    const data = jobs.map((j) => ({ ...j, counts: byJob[j._id] || { applied: 0, accepted: 0, rejected: 0 } }));

    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};
const getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("contractorId", "name profileImage");
    if (!job) return res.status(404).json({ message: "Job not found" });
    return res.status(200).json({ success: true, data: job });
  } catch (error) {
    return res.status(400).json({ message: "Invalid job id" });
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
      pickJobFields(req.body),
      { new: true, runValidators: true }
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

    job.status = job.status === "closed" ? "open" : "closed";
    await job.save();

    return res.status(200).json({ success: true, data: job });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
module.exports = { createJob, getJobs, getJob, getMyJobs, deleteJob, editJob, toggleJobStatus };