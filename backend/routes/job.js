const express = require('express');
const { createJob, getJobs, getJob, getMyJobs, deleteJob, editJob, toggleJobStatus } = require('../controllers/jobController');
const auth = require("../middleware/auth");
const router = express.Router();

router.post('/', auth, createJob);
router.get('/', getJobs);
router.get('/my-jobs', auth, getMyJobs);
router.get("/:id", getJob);
router.put("/:id", auth, editJob);
router.delete('/:id', auth, deleteJob);
router.patch("/:id/status", auth, toggleJobStatus);
module.exports = router;