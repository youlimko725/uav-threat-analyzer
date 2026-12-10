const API_BASE = process.env.REACT_APP_API_URL || "";

export async function listDrones(threat) {
  const url = threat ? `/drones?threat=${threat}` : "/drones";
  const res = await fetch(`${API_BASE}${url}`);
  if (!res.ok) throw new Error("Failed to load drone readings");
  return res.json();
}

export async function createDrone(reading) {
  const res = await fetch(`${API_BASE}/drones`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reading),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Failed to add drone reading");
  }
  return res.json();
}

export async function deleteDrone(id) {
  const res = await fetch(`${API_BASE}/drones/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete drone reading");
  return res.json();
}
