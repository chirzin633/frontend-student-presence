import { ArrowDown, ArrowUp } from "lucide-react";
import ProgressBar from "./ProgressBar";

export default function StatCard(props) {
  const {
    title,
    value,
    percent,
    trend = "up", // "up" | "down" | "neutral"
    barClassName = "bg-gradient-teal",
    hint,
  } = props;

  const TrendIcon = trend === "down" ? ArrowDown : ArrowUp;
  const trendColor =
    trend === "down"
      ? "text-brand-danger"
      : trend === "neutral"
        ? "text-text-secondary"
        : "text-brand-teal";

  return (
    <div className="bg-dash-card rounded p-6 shadow-sm">
      <h3 className="text-sm font-medium text-gray-200 mb-4">{title}</h3>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {trend !== "neutral" && (
            <TrendIcon className={`w-5 h-5 ${trendColor}`} />
          )}
          <span className="text-2xl font-light text-white">{value}</span>
        </div>
        {percent != null && trend !== "neutral" && (
          <span className="text-xs text-gray-300">{percent}%</span>
        )}
      </div>
      {percent != null && trend !== "neutral" && (
        <ProgressBar value={percent} barClassName={barClassName} />
      )}
      {hint && <p className="text-xs text-text-secondary mt-3">{hint}</p>}
    </div>
  );
}
