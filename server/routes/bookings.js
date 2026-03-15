// server/routes/bookings.js
const router = require("express").Router();
const Booking = require("../models/Booking");
const Station = require("../models/Station");
const { protect, adminOnly } = require("../middleware/auth");

// ── Conflict Check Helper ───────────────────────────────────
const toMin = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const checkConflict = async ({ stationId, slotDate, startTime, endTime, chargerType, excludeId }) => {
  const newStart = toMin(startTime);
  const newEnd   = toMin(endTime);

  const query = {
    stationId,
    slotDate,
    chargerType,
    status: { $nin: ["cancelled"] },
  };
  if (excludeId) query._id = { $ne: excludeId };

  const existing = await Booking.find(query);

  const conflicts = existing.filter((b) => {
    const s = toMin(b.startTime);
    const e = toMin(b.endTime);
    return newStart < e && newEnd > s;   // overlap condition
  });

  const station = await Station.findById(stationId);
  const maxUnits = chargerType === "DC" ? station?.dcUnits : station?.acUnits;

  if (conflicts.length >= maxUnits) {
    // Find next free slot
    const lastEnd = Math.max(...existing.map((b) => toMin(b.endTime)));
    const nh = String(Math.floor(lastEnd / 60)).padStart(2, "0");
    const nm = String(lastEnd % 60).padStart(2, "0");
    return {
      hasConflict: true,
      message: `All ${maxUnits} ${chargerType} chargers are booked for this time.`,
      suggestion: `${nh}:${nm}`,
    };
  }
  return { hasConflict: false };
};

// GET /api/bookings — admin sees all, user sees own
router.get("/", protect, async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { userId: req.user._id };
    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/my — current user's bookings
router.get("/my", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/bookings/check — check slot conflict before booking
router.post("/check", protect, async (req, res) => {
  try {
    const result = await checkConflict(req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/bookings — create booking
router.post("/", protect, async (req, res) => {
  try {
    const conflict = await checkConflict({ ...req.body, stationId: req.body.stationId });
    if (conflict.hasConflict)
      return res.status(409).json(conflict);

    const booking = await Booking.create({ ...req.body, userId: req.user._id });

    // Decrement available units on station
    const field = req.body.chargerType === "DC" ? "availableDC" : "availableAC";
    await Station.findByIdAndUpdate(req.body.stationId, { $inc: { [field]: -1 } });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/bookings/:id/status — update status
router.put("/:id/status", protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Only owner or admin can update
    if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== "admin")
      return res.status(403).json({ message: "Not allowed" });

    const { status } = req.body;
    booking.status = status;
    await booking.save();

    // If cancelled, restore unit
    if (status === "cancelled") {
      const field = booking.chargerType === "DC" ? "availableDC" : "availableAC";
      const station = await Station.findById(booking.stationId);
      const max = booking.chargerType === "DC" ? station?.dcUnits : station?.acUnits;
      await Station.findByIdAndUpdate(booking.stationId, {
        [field]: Math.min(max, (station?.[field] || 0) + 1),
      });

      // Update revenue if completed
    } else if (status === "completed") {
      await Station.findByIdAndUpdate(booking.stationId, { $inc: { totalRevenue: booking.amount } });
    }

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/analytics — admin revenue summary
router.get("/analytics/summary", protect, adminOnly, async (req, res) => {
  try {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const completed = await Booking.find({ status: "completed" });

    const daily = days.map((day) => {
      const dayBookings = completed.filter(
        (b) => b.slotDate && days[new Date(b.slotDate).getDay()] === day
      );
      return {
        day,
        revenue: dayBookings.reduce((s, b) => s + (b.amount || 0), 0),
        bookings: dayBookings.length,
      };
    });

    const total = completed.reduce((s, b) => s + (b.amount || 0), 0);
    res.json({ daily, total, count: completed.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
