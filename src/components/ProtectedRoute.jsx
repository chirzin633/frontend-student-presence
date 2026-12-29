import { Navigate, useLocation } from "react-router";
import { clearToken, getToken } from "../lib/auth";
import { useAuth } from "../context/AuthContext";
import { Loader2 } from "lucide-react";

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const { status, user, bootError, retryBoot } = useAuth();

  // belum ada token langsung login
  if (!getToken()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // sedang restore /profile
  if (status === "booting") {
    return (
      <div className="min-h-screen bg-dash-bg text-text-primary flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-brand-teal" />
        <p className="text-sm text-text-secondary">Memuat sesi...</p>
      </div>
    );
  }

  // gagal restore
  if (status === "error") {
    return (
      <div className="min-h-screen bg-dash-bg text-text-primary flex flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-lg font-medium">Gagal memuat sesi</h1>
        <p className="text-sm text-text-secondary max-w-md">
          {bootError?.response?.data?.message ||
            "Terjadi kesalahan saat memuat profil. Periksa koneksi Anda."}
        </p>
        <div className="flex gap-3">
          <button
            onClick={retryBoot}
            className="px-4 py-2 rounded bg-gradient-teal text-white text-sm font-medium"
          >
            Coba Lagi
          </button>
          <button
            onClick={() => {
              clearToken();
              window.location.assign("/login");
            }}
            className="px-4 py-2 rounded border border-dash-border text-sm text-text-primary hover:bg-dash-card"
          >
            Ke Halaman Login
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
