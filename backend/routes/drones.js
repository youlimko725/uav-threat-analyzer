const express = require("express");
const { assessThreat, LEVELS } = require("../threat");
const store = require("../store");

const router = express.Router();

function parseReading(req) {
  const velocity = Number(req.body.velocity);
  const distance = Number(req.body.distance);
  const date = new Date(req.body.date);
  const errors = [];
  if (!Number.isFinite(velocity) || velocity < 0) {
    errors.push("velocity must be a number >= 0");
  }
  if (!Number.isFinite(distance) || distance < 0) {
    errors.push("distance must be a number >= 0");
  }
  if (!req.body.date || Number.isNaN(date.getTime())) {
    errors.push("date must be a valid date");
  }
  return { velocity, distance, date, errors };
}

// GET /drones — list readings, newest first.
// Optional filter: /drones?threat=high
router.get("/", async (req, res, next) => {
  try {
    const threat = req.query.threat;
    if (threat && !LEVELS.includes(threat)) {
      return res
        .status(400)
        .json({ error: `threat must be one of: ${LEVELS.join(", ")}` });
    }
    const drones = await store.listDrones(threat);
    res.json(drones);
  } catch (err) {
    next(err);
  }
});

// GET /drones/:id
router.get("/:id", async (req, res, next) => {
  try {
    const drone = await store.getDrone(req.params.id);
    if (!drone) return res.status(404).json({ error: "Drone reading not found" });
    res.json(drone);
  } catch (err) {
    next(err);
  }
});

// POST /drones — threat level is computed server-side, never trusted
// from the client.
router.post("/", async (req, res, next) => {
  try {
    const { velocity, distance, date, errors } = parseReading(req);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join("; ") });
    }
    const { threatLevel, ttcSeconds } = assessThreat(velocity, distance);
    const drone = await store.createDrone({
      velocity,
      distance,
      date,
      threatLevel,
      ttcSeconds: Number.isFinite(ttcSeconds) ? ttcSeconds : null,
    });
    res.status(201).json(drone);
  } catch (err) {
    next(err);
  }
});

// PATCH /drones/:id
router.patch("/:id", async (req, res, next) => {
  try {
    const { velocity, distance, date, errors } = parseReading(req);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join("; ") });
    }
    const { threatLevel, ttcSeconds } = assessThreat(velocity, distance);
    const drone = await store.updateDrone(req.params.id, {
      velocity,
      distance,
      date,
      threatLevel,
      ttcSeconds: Number.isFinite(ttcSeconds) ? ttcSeconds : null,
    });
    if (!drone) return res.status(404).json({ error: "Drone reading not found" });
    res.json(drone);
  } catch (err) {
    next(err);
  }
});

// DELETE /drones/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await store.deleteDrone(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Drone reading not found" });
    res.json({ message: "Drone reading deleted." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
