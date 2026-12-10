/**
 * Data layer with a MongoDB / in-memory fallback.
 *
 * When Mongoose is connected (readyState 1) readings are stored in
 * MongoDB. Otherwise — no ATLAS_URI, MongoDB down, or tests — the
 * same functions use a plain in-memory Map, so the API still works
 * and the tests run without a live database. The in-memory store
 * is intentionally not persisted: it is a fallback, not a database.
 */
const crypto = require("node:crypto");
const mongoose = require("mongoose");
const Drone = require("./models/drone.model");

const memory = new Map();

function useMongo() {
  return mongoose.connection.readyState === 1;
}

function toPublic(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const { _id, __v, ...rest } = obj;
  return { id: _id ? String(_id) : obj.id, ...rest };
}

function applyThreatFilter(list, threat) {
  if (!threat) return list;
  return list.filter((d) => d.threatLevel === threat);
}

async function listDrones(threat) {
  if (useMongo()) {
    const query = threat ? { threatLevel: threat } : {};
    const docs = await Drone.find(query).sort({ date: -1 }).lean();
    return docs.map((d) => toPublic(d));
  }
  const list = [...memory.values()].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
  return applyThreatFilter(list, threat);
}

async function getDrone(id) {
  if (useMongo()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return toPublic(await Drone.findById(id).lean());
  }
  return memory.get(id) || null;
}

async function createDrone(data) {
  if (useMongo()) {
    const doc = await Drone.create(data);
    return toPublic(doc);
  }
  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    ...data,
    date: new Date(data.date).toISOString(),
    createdAt: now,
    updatedAt: now,
  };
  memory.set(record.id, record);
  return record;
}

async function updateDrone(id, data) {
  if (useMongo()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc = await Drone.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    }).lean();
    return toPublic(doc);
  }
  const existing = memory.get(id);
  if (!existing) return null;
  const updated = {
    ...existing,
    ...data,
    date: new Date(data.date).toISOString(),
    updatedAt: new Date().toISOString(),
  };
  memory.set(id, updated);
  return updated;
}

async function deleteDrone(id) {
  if (useMongo()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return false;
    const doc = await Drone.findByIdAndDelete(id);
    return doc !== null;
  }
  return memory.delete(id);
}

// Test helper: clear the in-memory store.
function _clearMemory() {
  memory.clear();
}

module.exports = {
  listDrones,
  getDrone,
  createDrone,
  updateDrone,
  deleteDrone,
  _clearMemory,
};
