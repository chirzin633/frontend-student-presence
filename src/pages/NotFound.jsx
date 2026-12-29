import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-dash-bg text-text-primary flex flex-col items-center justify-center gap-4">
      <h1 className="text-4xl font-light">404</h1>
      <p className="text-text-secondary">Halaman tidak ditemukan.</p>
      <Link
        to="/dashboard"
        className="px-4 py-2 rounded bg-gradient-teal text-white text-sm font-medium"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  );
}
