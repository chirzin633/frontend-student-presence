export default function Skeleton(props) {
  const { className = "" } = props;

  return (
    <div
      className={`animate-pulse bg-dash-border/40 rounded ${className}`}
      aria-hidden="true"
    />
  );
}
