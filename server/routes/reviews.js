// server/routes/reviews.js
const router = require("express").Router();
const Review = require("../models/Review");
const Station = require("../models/Station");
const { protect } = require("../middleware/auth");

// GET /api/reviews/:stationId
router.get("/:stationId", async (req, res) => {
  try {
    const reviews = await Review.find({ stationId: req.params.stationId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/reviews
router.post("/", protect, async (req, res) => {
  try {
    const review = await Review.create({ ...req.body, userId: req.user._id, userName: req.user.name });

    // Recalculate station average rating
    const all = await Review.find({ stationId: req.body.stationId });
    const avg = all.reduce((s, r) => s + r.rating, 0) / all.length;
    await Station.findByIdAndUpdate(req.body.stationId, {
      rating: Math.round(avg * 10) / 10,
      reviewCount: all.length,
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
