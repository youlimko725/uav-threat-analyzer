const mongoose = require("mongoose");

const droneSchema = new mongoose.Schema(
  {
    velocity: { type: Number, required: true, min: 0 },
    distance: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
    // Computed server-side by assessThreat() on create/update.
    // Never trust a client-supplied threat level.
    threatLevel: {
      type: String,
      required: true,
      enum: ["low", "medium", "high", "critical"],
    },
    // Seconds to collision. Null when the drone is stationary
    // (velocity 0), because time-to-collision is infinite.
    ttcSeconds: { type: Number, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Drone", droneSchema);
