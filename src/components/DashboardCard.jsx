import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export default function DashboardCard({ icon: Icon, label, value, detail, trend }) {
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;
  return (
    <article className="metric-card">
      <div className="metric-card-top">
        <span className="metric-icon">{Icon && <Icon size={19} strokeWidth={1.8} />}</span>
        {trend && (
          <span className={`metric-trend metric-trend-${trend}`}>
            <TrendIcon size={14} /> {trend === "down" ? "Spread" : "Dataset"}
          </span>
        )}
      </div>
      <p className="metric-label">{label}</p>
      <p className="metric-value">{value}</p>
      <p className="metric-detail">{detail}</p>
    </article>
  );
}
