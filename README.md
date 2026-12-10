# Counter-UAV Threat Analyzer

A full-stack MERN app that logs drone readings (velocity, distance, date)
and scores each reading's threat level from its velocity and distance.

## The research behind it

This started as research on Counter-UAV (counter-drone) systems. The idea:
use a modified off-the-shelf Doppler radar speed gun instead of a
conventional Doppler radar sensor, and assess whether an incoming
drone is a threat based on its velocity and distance from a facility.

- Published paper: [UAV Threat Level Assessment based on the Velocity and Distance from Collision](https://ieeexplore.ieee.org/document/9287915) — 2020 4th IEEE International Conference on Robotic Computing (IRC)

## How the threat score works

For each reading the server computes time-to-collision:

```
time-to-collision = distance / velocity
```

and then a threat level:

| Level | Rule |
|---|---|
| `critical` | time-to-collision < 5 s, **or** distance < 50 m while velocity > 10 m/s |
| `high` | time-to-collision < 15 s |
| `medium` | time-to-collision < 30 s |
| `low` | otherwise (including a stationary / hovering drone, velocity 0) |

This is a **simplified model** inspired by the paper's velocity/distance
idea — not the full paper algorithm, which used sectors and the radar
hardware. The thresholds are documented in `backend/threat.js`, and the
server always computes the level itself; a client-supplied threat level
is ignored. See `backend/threat.js` for the exact rules.

## How to run it

Prerequisites: Node.js 20+, and MongoDB if you want persistence
(without it, the API runs on an in-memory store — see below).

```bash
# 1. Backend
cp backend/.env.example backend/.env   # then fill in ATLAS_URI if using MongoDB
cd backend && npm install && npm start

# 2. Frontend (in a second terminal)
cd frontend && npm install && npm start

# 3. Open http://localhost:3000 — the API runs on http://localhost:5000
```

Or with Docker (API + MongoDB together):

```bash
docker compose up --build
```

No MongoDB? The backend logs a warning and keeps running on an
in-memory store, so you can try the API and UI without a database.
In-memory readings disappear when the server restarts.

## API

Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | `{"status": "ok"}` |
| `GET` | `/drones` | List readings, newest first |
| `GET` | `/drones?threat=high` | Filter by threat level (`low`, `medium`, `high`, `critical`) |
| `GET` | `/drones/:id` | One reading |
| `POST` | `/drones` | Create a reading — body: `velocity`, `distance`, `date` |
| `PATCH` | `/drones/:id` | Update a reading (same body) |
| `DELETE` | `/drones/:id` | Delete a reading |

Example:

```bash
curl -X POST http://localhost:5000/drones \
  -H "Content-Type: application/json" \
  -d '{"velocity": 20, "distance": 50, "date": "2026-12-09T10:00:00.000Z"}'
# -> {"id": "...", "velocity": 20, "distance": 50,
#     "threatLevel": "critical", "ttcSeconds": 2.5, ...}
```

Validation: `velocity` and `distance` must be numbers >= 0, `date` must
be a valid date. Invalid input returns `400` with a clear error message;
an unknown id returns `404`.

## Tests

```bash
cd backend && npm test
# Node's built-in test runner (node:test), no extra framework.
# Covers threat-score boundaries (critical/high/medium/low, zero
# velocity, negative input) and the API (create, filter, PATCH, DELETE,
# 400/404 cases) using the in-memory store — no live database needed.
```

Frontend tests:

```bash
cd frontend && npm test
```

## Project structure

```
.
├── README.md
├── docker-compose.yml
├── .env.example            # placeholders only — never put a real secret here
├── backend/
│   ├── app.js              # Express app (exported for tests)
│   ├── server.js           # DB connect + listen; never crashes if Mongo is down
│   ├── threat.js           # pure threat-scoring function + thresholds
│   ├── store.js            # MongoDB with in-memory fallback
│   ├── models/drone.model.js
│   ├── routes/drones.js
│   └── tests/              # threat.test.js, api.test.js
└── frontend/
    └── src/                # React 18, react-router-dom v6 (element=, not component=)
```
