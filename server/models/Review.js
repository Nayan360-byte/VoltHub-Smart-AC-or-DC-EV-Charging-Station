// server/models/Review.js
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    stationId:  { type: mongoose.Schema.Types.ObjectId, ref: "Station", required: true },
    bookingId:  { type: mongoose.Schema.Types.ObjectId, ref: "Booking" },
    userName:   { type: String },
    rating:     { type: Number, min: 1, max: 5, required: true },
    comment:    { type: String, trim: true },
    helpfulCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);
