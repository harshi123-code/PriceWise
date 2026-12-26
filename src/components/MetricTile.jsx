export default function MetricTile({ label, value, detail, accent = false }) {
  return (
    <div className={`metric-tile${accent ? " metric-tile-accent" : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </div>
  );
}
