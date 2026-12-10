/**
 * Threat scoring — pure function, no I/O, no database.
 *
 * Simplified model inspired by the paper's velocity/distance idea:
 * "UAV Threat Level Assessment based on the Velocity and Distance
 * from Collision" (2020 4th IEEE International Conference on Robotic
 * Computing, https://ieeexplore.ieee.org/document/9287915).
 *
 * This is NOT the full paper algorithm (which used sectors and a
 * modified Doppler radar sensor). It is a transparent, testable
 * approximation for the web app: a fast, close drone is more
 * threatening than a slow, far one.
 *
 * Inputs:
 *   velocity — metres per second, >= 0
 *   distance — metres from the protected facility, >= 0
 *
 * Output: { threatLevel, ttcSeconds, reason }
 *   ttcSeconds — time to collision = distance / velocity.
 *                Infinity when velocity is 0 (stationary/hovering).
 *
 * Thresholds (documented here and in the README):
 *   critical — ttc < 5 s, OR distance < 50 m while velocity > 10 m/s
 *   high     — ttc < 15 s
 *   medium   — ttc < 30 s
 *   low      — otherwise
 */

const LEVELS = ["low", "medium", "high", "critical"];

function assessThreat(velocity, distance) {
  if (!Number.isFinite(velocity) || !Number.isFinite(distance)) {
    throw new Error("velocity and distance must be numbers");
  }
  if (velocity < 0 || distance < 0) {
    throw new Error("velocity and distance must be >= 0");
  }

  const ttcSeconds = velocity === 0 ? Infinity : distance / velocity;

  let threatLevel;
  let reason;
  if (ttcSeconds < 5 || (distance < 50 && velocity > 10)) {
    threatLevel = "critical";
    reason =
      ttcSeconds < 5
        ? `Time to collision is ${formatTtc(ttcSeconds)} — under 5 seconds.`
        : "Very close (under 50 m) and fast (over 10 m/s).";
  } else if (ttcSeconds < 15) {
    threatLevel = "high";
    reason = `Time to collision is ${formatTtc(ttcSeconds)} — under 15 seconds.`;
  } else if (ttcSeconds < 30) {
    threatLevel = "medium";
    reason = `Time to collision is ${formatTtc(ttcSeconds)} — under 30 seconds.`;
  } else {
    threatLevel = "low";
    reason =
      velocity === 0
        ? "Drone is stationary or hovering — no approach."
        : `Time to collision is ${formatTtc(ttcSeconds)} — 30 seconds or more.`;
  }

  return { threatLevel, ttcSeconds, reason };
}

function formatTtc(ttc) {
  if (!Number.isFinite(ttc)) return "infinite";
  return `${ttc.toFixed(1)}s`;
}

module.exports = { assessThreat, LEVELS };
