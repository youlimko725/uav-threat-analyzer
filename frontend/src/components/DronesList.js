import { useEffect, useState } from "react";
import { listDrones, deleteDrone } from "../api";
import ThreatBadge from "./ThreatBadge";

function formatTtc(ttcSeconds) {
  if (ttcSeconds === null || ttcSeconds === undefined) return "—";
  return `${ttcSeconds.toFixed(1)}s`;
}

export default function DronesList() {
  const [drones, setDrones] = useState([]);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    listDrones(filter || undefined)
      .then((data) => {
        setDrones(data);
        setError("");
      })
      .catch(() => {
        setError("Could not load readings. Is the backend running on port 5000?");
        setDrones([]);
      })
      .finally(() => setLoading(false));
  }, [filter]);

  async function handleDelete(id) {
    try {
      await deleteDrone(id);
      setDrones((prev) => prev.filter((d) => d.id !== id));
    } catch {
      setError("Could not delete that reading.");
    }
  }

  return (
    <div>
      <h2>Drone Readings</h2>
      <label>
        Filter by threat:{" "}
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </label>
      {loading && <p>Loading…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && drones.length === 0 && (
        <p>No readings yet. Add one from the Create page.</p>
      )}
      <table>
        <thead>
          <tr>
            <th>Velocity (m/s)</th>
            <th>Distance (m)</th>
            <th>Time to collision</th>
            <th>Threat</th>
            <th>Date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {drones.map((d) => (
            <tr key={d.id}>
              <td>{d.velocity}</td>
              <td>{d.distance}</td>
              <td>{formatTtc(d.ttcSeconds)}</td>
              <td>
                <ThreatBadge level={d.threatLevel} />
              </td>
              <td>{new Date(d.date).toLocaleString()}</td>
              <td>
                <button onClick={() => handleDelete(d.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
