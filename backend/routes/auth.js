const express = require("express");
const router = express.Router();
const { register, login, sendOtp, verifyOtp, resetPassword } = require("../controllers/authController");
const auth = require("../middleware/auth");
const User = require("../models/User");
const upload = require("../middleware/upload");
const path = require("path");
const fs = require("fs");

// Clients may only change these fields. role, password, mobile etc. are never taken from the body.
const PROFILE_FIELDS = ["name", "age", "workingHours", "wages", "skill", "location", "availableToday"];
const pickProfile = (body) => {
  const out = {};
  for (const k of PROFILE_FIELDS) if (body[k] !== undefined) out[k] = body[k];
  return out;
};

router.post("/register", register);
router.post("/login", login);

// Forgot password routes
router.post("/forgot-password/send-otp", sendOtp);
router.post("/forgot-password/verify-otp", verifyOtp);
router.post("/forgot-password/reset", resetPassword);

// Profile setup route
router.post("/profile", auth, async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(
      req.user.userId,
      { ...pickProfile(req.body), profileComplete: true },
      { new: true }
    );
    res.json({ user: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/profile/update", auth, async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(
      req.user.userId,
      pickProfile(req.body),
      { new: true }
    ).select("-password");
    res.json({ success: true, user: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Profile photo upload / replace
router.post("/profile/photo", auth, upload.single("profileImage"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const user = await User.findById(req.user.userId);

    // Delete old photo if exists
    if (user.profileImage) {
      const oldPath = path.join(__dirname, "../uploads/profiles", path.basename(user.profileImage));
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    const imageUrl = "/uploads/profiles/" + req.file.filename;
    const updated = await User.findByIdAndUpdate(
      req.user.userId,
      { profileImage: imageUrl },
      { new: true }
    ).select("-password");

    res.json({ success: true, profileImage: updated.profileImage, user: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Remove profile photo
router.delete("/profile/photo", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (user.profileImage) {
      const oldPath = path.join(__dirname, "../uploads/profiles", path.basename(user.profileImage));
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    const updated = await User.findByIdAndUpdate(
      req.user.userId,
      { profileImage: null },
      { new: true }
    ).select("-password");

    res.json({ success: true, user: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;