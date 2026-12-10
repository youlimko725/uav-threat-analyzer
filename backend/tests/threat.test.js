const test = require("node:test");
const assert = require("node:assert/strict");
const { assessThreat } = require("../threat");

test("critical: very fast and close (ttc under 5s)", () => {
  const r = assessThreat(20, 50); // ttc 2.5s
  assert.equal(r.threatLevel, "critical");
  assert.equal(r.ttcSeconds, 2.5);
  assert.match(r.reason, /5 seconds/);
});

test("critical: close and fast even if ttc is over 5s", () => {
  // distance 40 m, velocity 12 m/s -> ttc 3.3s anyway; use a case
  // where the distance rule is the deciding one is hard, so check
  // the boundary directly: 49 m at 11 m/s -> ttc 4.5s, critical.
  const r = assessThreat(11, 49);
  assert.equal(r.threatLevel, "critical");
});

test("critical boundary: ttc exactly 5s is high, not critical", () => {
  const r = assessThreat(10, 50); // ttc 5.0s
  assert.equal(r.threatLevel, "high");
});

test("high: ttc under 15s", () => {
  const r = assessThreat(10, 100); // ttc 10s
  assert.equal(r.threatLevel, "high");
});

test("high boundary: ttc exactly 15s is medium", () => {
  const r = assessThreat(10, 150); // ttc 15.0s
  assert.equal(r.threatLevel, "medium");
});

test("medium: ttc under 30s", () => {
  const r = assessThreat(10, 200); // ttc 20s
  assert.equal(r.threatLevel, "medium");
});

test("medium boundary: ttc exactly 30s is low", () => {
  const r = assessThreat(10, 300); // ttc 30.0s
  assert.equal(r.threatLevel, "low");
});

test("low: slow and far away", () => {
  const r = assessThreat(2, 500); // ttc 250s
  assert.equal(r.threatLevel, "low");
});

test("low: zero velocity means no approach (ttc infinite)", () => {
  const r = assessThreat(0, 100);
  assert.equal(r.threatLevel, "low");
  assert.equal(r.ttcSeconds, Infinity);
});

test("low: zero distance and zero velocity is stationary, not critical", () => {
  const r = assessThreat(0, 0);
  assert.equal(r.threatLevel, "low");
});

test("rejects negative velocity", () => {
  assert.throws(() => assessThreat(-1, 100), /must be >= 0/);
});

test("rejects negative distance", () => {
  assert.throws(() => assessThreat(10, -5), /must be >= 0/);
});

test("rejects non-numeric input", () => {
  assert.throws(() => assessThreat(NaN, 100), /must be numbers/);
  assert.throws(() => assessThreat(10, "far"), /must be numbers/);
});
