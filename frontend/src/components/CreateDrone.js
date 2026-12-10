import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createDrone } from "../api";

export default function CreateDrone() {
  const [velocity, setVelocity] = useState("");
  const [distance, setDistance] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    const v = Number(velocity);
    const d = Number(distance);
    if (!Number.isFinite(v) || v < 0) {
      setError("Velocity must be a number >= 0.");
      return;
    }
    if (!Number.isFinite(d) || d < 0) {
      setError("Distance must be a number >= 0.");
      return;
    }
    if (!date) {
      setError("Date is required.");
      return;
    }
    try {
      await createDrone({ velocity: v, distance: d, date: new Date(date).toISOString() });
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2>Add a Drone Reading</h2>
      <p>The threat level is computed by the server from velocity and distance.</p>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Velocity (m/s)
            <input
              type="number"
              min="0"
              step="any"
              value={velocity}
              onChange={(e) => setVelocity(e.target.value)}
              required
            />
          </label>
        </div>
        <div>
          <label>
            Distance (m)
            <input
              type="number"
              min="0"
              step="any"
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
              required
            />
          </label>
        </div>
        <div>
          <label>
            Date
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
        </div>
        <button type="submit">Add reading</button>
      </form>
    </div>
  );
}
