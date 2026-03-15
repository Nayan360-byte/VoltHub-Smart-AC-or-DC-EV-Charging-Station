// server/models/Station.js
const mongoose = require("mongoose");

const stationSchema = new mongoose.Schema(
  {
    ownerId:         { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name:            { type: String, required: true, trim: true },
    address:         { type: String, required: true },
    lat:             { type: Number, default: 0 },
    lng:             { type: Number, default: 0 },
    acUnits:         { type: Number, default: 0 },
    dcUnits:         { type: Number, default: 0 },
    availableAC:     { type: Number, default: 0 },
    availableDC:     { type: Number, default: 0 },
    priceAC:         { type: Number, default: 10 },
    priceDC:         { type: Number, default: 20 },
    peakMultiplier:  { type: Number, default: 1.5 },
    isOpen:          { type: Boolean, default: true },
    rating:          { type: Number, default: 0 },
    reviewCount:     { type: Number, default: 0 },
    totalRevenue:    { type: Number, default: 0 },
    amenities:       [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Station", stationSchema);
