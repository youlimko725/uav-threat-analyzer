const COLORS = {
  low: "#2e7d32",
  medium: "#ed6c02",
  high: "#d32f2f",
  critical: "#7b1fa2",
};

export default function ThreatBadge({ level }) {
  const color = COLORS[level] || "#666";
  return (
    <span
      style={{
        backgroundColor: color,
        color: "#fff",
        borderRadius: 12,
        padding: "2px 10px",
        fontSize: 12,
        fontWeight: 700,
        textTransform: "uppercase",
      }}
    >
      {level}
    </span>
  );
}
