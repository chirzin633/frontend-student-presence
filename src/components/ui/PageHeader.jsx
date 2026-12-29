export default function PageHeader(props) {
  const { title, breadcrumb = [] } = props;

  return (
    <div className="mb-6">
      <h1 className="text-lg font-medium text-white">{title}</h1>
      {breadcrumb.length > 0 && (
        <div className="text-xs text-text-secondary mt-1 flex items-center gap-2">
          {breadcrumb.map((item, idx) => (
            <span key={idx} className="flex items-center gap-2">
              {idx > 0 && <span className="text-[9px]">›</span>}
              <span
                className={idx === breadcrumb.length - 1 ? "text-gray-300" : ""}
              >
                {item}
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
