// server/routes/stations.js
const router = require("express").Router();
const Station = require("../models/Station");
const { protect, adminOnly } = require("../middleware/auth");

// GET /api/stations — all stations (public)
router.get("/", async (req, res) => {
  try {
    const stations = await Station.find().sort({ createdAt: -1 });
    res.json(stations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/stations/:id
router.get("/:id", async (req, res) => {
  try {
    const station = await Station.findById(req.params.id);
    if (!station) return res.status(404).json({ message: "Station not found" });
    res.json(station);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/stations — admin only
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const station = await Station.create({ ...req.body, ownerId: req.user._id });
    res.status(201).json(station);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/stations/:id — admin only
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const station = await Station.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!station) return res.status(404).json({ message: "Station not found" });
    res.json(station);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/stations/:id — admin only
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Station.findByIdAndDelete(req.params.id);
    res.json({ message: "Station deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
