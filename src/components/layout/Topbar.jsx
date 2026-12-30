import { useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { Bell, Menu, Search, Settings, Sun, User } from "lucide-react";
import { confirmAction } from "../../lib/alert";

export default function Topbar(props) {
  const { onMenuClick } = props;

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  async function handleLogout() {
    const isConfirmed = await confirmAction({
      title: "Keluar dari aplikasi?",
      text: "Anda harus login kembali untuk mengakses dashboard.",
      confirmText: "Ya, keluar",
      cancelText: "Batal",
      confirmButtonColor: "#04a9f5",
    });

    if (!isConfirmed) {
      return;
    }

    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="h-16 bg-dash-bg border-b border-dash-border/40 flex items-center justify-between px-4 sm:px-6 shrink-0">
      <div className="flex items-center gap-5 text-text-secondary">
        <button
          onClick={onMenuClick}
          className="lg:hidden hover:text-white transition"
          title="Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button className="hover:text-white transition" title="Cari">
          <Search className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-5 sm:gap-6 text-text-secondary">
        <button
          className="hover:text-white transition hidden sm:block"
          title="Tema"
        >
          <Sun className="w-5 h-5" />
        </button>
        <button
          onClick={() => navigate("/school-settings")}
          className="hover:text-white transition hidden sm:block"
          title="Pengaturan"
        >
          <Settings className="w-5 h-5" />
        </button>
        <button
          className="relative hover:text-white transition"
          title="Notifikasi"
        >
          <Bell className="w-5 h-5" />
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 hover:text-white transition"
          title={user ? `${user.name} - keluar` : "Keluar"}
        >
          <User className="w-5 h-5" />
          <span className="hidden md:inline text-sm text-text-primary">
            {user?.name ?? "-"}
          </span>
        </button>
      </div>
    </header>
  );
}
