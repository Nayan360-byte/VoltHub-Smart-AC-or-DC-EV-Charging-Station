// server/routes/users.js
const router = require("express").Router();
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

// GET /api/users — admin only
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/users/like/:stationId — toggle liked station
router.put("/like/:stationId", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const sid = req.params.stationId;
    const isLiked = user.likedStations.map(String).includes(sid);

    if (isLiked) {
      user.likedStations = user.likedStations.filter((id) => String(id) !== sid);
    } else {
      user.likedStations.push(sid);
    }
    await user.save();
    res.json({ likedStations: user.likedStations });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
