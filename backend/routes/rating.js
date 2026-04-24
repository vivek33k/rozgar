const express = require("express");
const auth = require("../middleware/auth");
const router = express.Router();
const Rating = require("../models/Rating");
const Application = require("../models/Application");

// Submit a rating
router.post("/", auth, async (req, res) => {
  try {
    const { applicationId, ratedTo, rating, review } = req.body;
    const ratedBy = req.user.userId;

    if (!applicationId || !ratedTo || !rating) {
      return res.status(400).json({ message: "applicationId, ratedTo and rating are required" });
    }

    // Check if already rated
    const existing = await Rating.findOne({ applicationId, ratedBy });
    if (existing) {
      return res.status(409).json({ message: "You have already rated this person" });
    }

    const newRating = await Rating.create({ applicationId, ratedBy, ratedTo, rating, review });

    res.status(201).json({ success: true, data: newRating });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get average rating for a user
router.get("/user/:userId", async (req, res) => {
  try {
    const ratings = await Rating.find({ ratedTo: req.params.userId });
    const avg = ratings.length
      ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
      : null;

    res.json({ success: true, average: avg, count: ratings.length, ratings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Check if already rated
router.get("/check/:applicationId", auth, async (req, res) => {
  try {
    const existing = await Rating.findOne({
      applicationId: req.params.applicationId,
      ratedBy: req.user.userId,
    });
    res.json({ rated: !!existing });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;