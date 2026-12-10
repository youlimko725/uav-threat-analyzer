const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../app");
const store = require("../store");

let server;
let base;

test.before(() => {
  store._clearMemory();
  return new Promise((resolve) => {
    server = app.listen(0, () => {
      base = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

test.after(() => new Promise((resolve) => server.close(resolve)));

test.beforeEach(() => store._clearMemory());

async function post(body) {
  const res = await fetch(`${base}/drones`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

test("GET /health returns ok", async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: "ok" });
});

test("POST /drones computes threat server-side and ignores client threatLevel", async () => {
  const { status, body } = await post({
    velocity: 20,
    distance: 50,
    date: "2026-12-09T10:00:00.000Z",
    threatLevel: "low", // must be ignored
  });
  assert.equal(status, 201);
  assert.equal(body.threatLevel, "critical");
  assert.equal(body.ttcSeconds, 2.5);
  assert.equal(body.velocity, 20);
  assert.ok(body.id);
});

test("POST /drones rejects negative velocity with 400", async () => {
  const { status, body } = await post({
    velocity: -1,
    distance: 50,
    date: "2026-12-09T10:00:00.000Z",
  });
  assert.equal(status, 400);
  assert.match(body.error, /velocity/);
});

test("POST /drones rejects an invalid date with 400", async () => {
  const { status } = await post({
    velocity: 5,
    distance: 100,
    date: "not-a-date",
  });
  assert.equal(status, 400);
});

test("GET /drones?threat=high filters by threat level", async () => {
  await post({ velocity: 20, distance: 50, date: "2026-12-09T10:00:00.000Z" });
  await post({ velocity: 1, distance: 500, date: "2026-12-09T10:00:00.000Z" });
  const res = await fetch(`${base}/drones?threat=high`);
  const list = await res.json();
  // The critical reading is not "high"; the low one is not either,
  // so the high filter returns an empty list here.
  assert.equal(res.status, 200);
  assert.equal(list.length, 0);

  const all = await (await fetch(`${base}/drones`)).json();
  assert.equal(all.length, 2);
  const critical = await (await fetch(`${base}/drones?threat=critical`)).json();
  assert.equal(critical.length, 1);
  assert.equal(critical[0].threatLevel, "critical");
});

test("GET /drones/:id returns 404 for an unknown id", async () => {
  const res = await fetch(`${base}/drones/no-such-id`);
  assert.equal(res.status, 404);
});

test("PATCH then DELETE a reading", async () => {
  const created = await post({
    velocity: 1,
    distance: 500,
    date: "2026-12-09T10:00:00.000Z",
  });
  const id = created.body.id;

  const patchedRes = await fetch(`${base}/drones/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      velocity: 20,
      distance: 50,
      date: "2026-12-09T10:00:00.000Z",
    }),
  });
  assert.equal(patchedRes.status, 200);
  assert.equal((await patchedRes.json()).threatLevel, "critical");

  const deletedRes = await fetch(`${base}/drones/${id}`, { method: "DELETE" });
  assert.equal(deletedRes.status, 200);

  const gone = await fetch(`${base}/drones/${id}`);
  assert.equal(gone.status, 404);
});
