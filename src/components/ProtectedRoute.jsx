import { Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { Loader2 } from "lucide-react";
import { clearToken } from "../lib/auth";

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { status, user, bootError, retryBoot, logout } = useAuth();

  async function handleBackToLogin() {
    await logout();
    navigate("/login", { replace: true });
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
            onClick={handleBackToLogin}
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
