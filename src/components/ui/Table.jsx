import Skeleton from "./Skeleton";

export default function Table(props) {
  const {
    columns,
    rows,
    isLoading = false,
    error = null,
    onRetry,
    emptyText = "Belum ada data.",
    rowKey = (row) => row.id,
  } = props;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-dash-border">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-4 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider ${
                  column.align === "right" ? "text-right" : ""
                } ${column.className ?? ""}`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-dash-border">
          {isLoading &&
            Array.from({ length: 5 }).map((_, index) => (
              <tr key={index}>
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3">
                    <Skeleton className="h-4 w-full max-w-30" />
                  </td>
                ))}
              </tr>
            ))}

          {!isLoading && error && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center">
                <p className="text-sm text-brand-danger mb-3">
                  Gagal memuat data.
                </p>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="px-3 py-1.5 rounded bg-gradient-teal text-white text-xs font-medium"
                  >
                    Coba Lagi
                  </button>
                )}
              </td>
            </tr>
          )}

          {!isLoading && !error && rows.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-10 text-center text-sm text-text-secondary"
              >
                {emptyText}
              </td>
            </tr>
          )}

          {!isLoading &&
            !error &&
            rows.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-[#323538] transition">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`px-4 py-3 text-sm text-text-primary ${
                      column.align === "right" ? "text-right" : ""
                    } ${column.className ?? ""}`}
                  >
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
