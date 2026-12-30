export default function Badge(props) {
  const { active, children } = props;

  const cls = active
    ? "bg-brand-teal/15 text-brand-teal border-brand-teal/30"
    : "bg-dash-border/40 text-text-secondary border-dash-border";

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-medium ${cls}`}
    >
      {children ?? (active ? "Aktif" : "Nonaktif")}
    </span>
  );
}
