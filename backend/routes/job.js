const express = require('express');
const { createJob, getJobs, getMyJobs, deleteJob, editJob, toggleJobStatus } = require('../controllers/jobController');
const auth = require("../middleware/auth");
console.log("✅ JOB ROUTES FILE LOADED");
const router = express.Router();

router.post('/', auth, createJob);
router.get('/', getJobs);
router.get('/my-jobs', auth, getMyJobs);
router.put("/:id", auth, editJob);
router.delete('/:id', auth, deleteJob);
router.patch("/:id/status", auth, toggleJobStatus);
module.exports = router;