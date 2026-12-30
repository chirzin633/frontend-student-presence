import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination(props) {
  const { meta, onPageChange } = props;

  if (!meta) {
    return null;
  }

  const { current_page, last_page, per_page, total } = meta;
  if (last_page <= 1 && total === 0) return null;

  const from = total === 0 ? 0 : (current_page - 1) * per_page + 1;
  const to = Math.min(current_page * per_page, total);

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-dash-border text-xs text-text-secondary">
      <span>
        Menampilkan {from}–{to} dari {total}
      </span>
      <div className="flex items-center gap-1">
        <button
          disabled={current_page <= 1}
          onClick={() => onPageChange(current_page - 1)}
          className="p-1.5 rounded border border-dash-border hover:bg-dash-card disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="px-2">
          {current_page} / {last_page || 1}
        </span>
        <button
          disabled={current_page >= last_page}
          onClick={() => onPageChange(current_page + 1)}
          className="p-1.5 rounded border border-dash-border hover:bg-dash-card disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Halaman berikutnya"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
