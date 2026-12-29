export default function ProgressBar(props) {
  const { value = 0, className = "", barClassName = "" } = props;
  const pct = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div
      className={`w-full h-1.5 bg-dash-track rounded-full overflow-hidden ${className}`}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ${barClassName || "bg-gradient-teal"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
