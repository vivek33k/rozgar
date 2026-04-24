const express = require("express");
const auth = require("../middleware/auth");
const {
  applyJob,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus,
  updatePaymentStatus,
} = require("../controllers/applicationController");
const router = express.Router();

router.post("/", auth, applyJob);
router.get("/", auth, getMyApplications);
router.get("/job/:jobId", auth, getJobApplicants);
router.patch("/:id/status", auth, updateApplicationStatus);
router.patch("/:id/payment", auth, updatePaymentStatus);

module.exports = router;