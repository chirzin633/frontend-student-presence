import { ShieldAlert } from "lucide-react";
import { Link } from "react-router";

export default function Forbidden() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-dash-bg text-text-primary flex flex-col items-center justify-center gap-4 p-6 text-center">
      <ShieldAlert className="w-12 h-12 text-brand-danger" />
      <h1 className="text-2xl font-medium">403 — Akses Ditolak</h1>
      <p className="text-sm text-text-secondary max-w-md">
        Anda tidak memiliki izin untuk membuka halaman ini.
      </p>
      <Link
        to="/dashboard"
        className="px-4 py-2 rounded bg-gradient-teal text-white text-sm font-medium"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  );
}
