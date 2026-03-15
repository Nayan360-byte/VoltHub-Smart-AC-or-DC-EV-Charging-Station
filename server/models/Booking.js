// server/models/Booking.js
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    userId:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    stationId:    { type: mongoose.Schema.Types.ObjectId, ref: "Station", required: true },
    stationName:  { type: String },
    slotDate:     { type: String, required: true },   // "YYYY-MM-DD"
    startTime:    { type: String, required: true },   // "HH:MM"
    endTime:      { type: String, required: true },   // "HH:MM"
    duration:     { type: Number, required: true },   // hours
    chargerType:  { type: String, enum: ["AC", "DC"], required: true },
    status:       { type: String, enum: ["pending", "active", "completed", "cancelled"], default: "pending" },
    amount:       { type: Number, required: true },
    isPeakHour:   { type: Boolean, default: false },
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
