import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileBarChart,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Monitor,
  School,
  ScrollText,
  Settings,
  UserCog,
  Users,
} from "lucide-react";
import { NavLink } from "react-router";

export default function Sidebar(props) {
  const { open, onClose } = props;

  return (
    <>
      {/* overlay mobile */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/50 z-20 lg:hidden ${
          open ? "" : "hidden"
        }`}
      />

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-dash-card flex flex-col transition-transform duration-300 border-r border-dash-border/50 ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* brand */}
        <div className="h-16 flex items-center px-6 gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-teal flex items-center justify-center text-white shadow-md">
            <School className="w-4 h-4" />
          </div>
          <span className="text-lg font-medium text-white tracking-wide">
            Presensi Siswa
          </span>
        </div>

        <div className="flex-1 overflow-y-auto py-4 text-sm">
          <MenuGroup label={"Navigation"}>
            <MenuItem to="/dashboard" icon={LayoutDashboard} end>
              Dashboard
            </MenuItem>
          </MenuGroup>

          <MenuGroup label="Data Master">
            <MenuItem to="/academic-years" icon={CalendarDays}>
              Tahun Ajaran
            </MenuItem>
            <MenuItem to="/grade-levels" icon={Layers}>
              Tingkatan
            </MenuItem>
            <MenuItem to="/majors" icon={BookOpen}>
              Jurusan
            </MenuItem>
            <MenuItem to="/classes" icon={School}>
              Kelas
            </MenuItem>
            <MenuItem to="/school-calendar" icon={CalendarDays}>
              Kalender Sekolah
            </MenuItem>
          </MenuGroup>

          <MenuGroup label="Akademik">
            <MenuItem to="/students" icon={Users}>
              Siswa
            </MenuItem>
            <MenuItem to="/teachers" icon={GraduationCap}>
              Guru
            </MenuItem>
          </MenuGroup>

          <MenuGroup label="Absensi">
            <MenuItem to="/attendance-records" icon={ClipboardList}>
              Rekap Absensi
            </MenuItem>
            <MenuItem to="/attendance-events" icon={UserCog}>
              Pulang Awal & Insiden
            </MenuItem>
          </MenuGroup>

          <MenuGroup label="Laporan">
            <MenuItem to="/reports" icon={FileBarChart}>
              Laporan
            </MenuItem>
          </MenuGroup>

          <MenuGroup label="Sistem">
            <MenuItem to="/devices" icon={Monitor}>
              Perangkat
            </MenuItem>
            <MenuItem to="/audit" icon={ScrollText}>
              Audit Log
            </MenuItem>
            <MenuItem to="/school-settings" icon={Settings}>
              Pengaturan Sekolah
            </MenuItem>
          </MenuGroup>
        </div>
      </aside>
    </>
  );
}

function MenuGroup(props) {
  const { label, children } = props;
  return (
    <div className="mt-6 first:mt-0">
      <div className="px-6 mb-2 text-[11px] font-bold text-text-secondary uppercase tracking-wider">
        {label}
      </div>
      {children}
    </div>
  );
}

function MenuItem(props) {
  const { to, icon: Icon, children, end } = props;
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-3 px-6 py-2.5 transition ${
          isActive
            ? "bg-dash-active text-white border-l-2 border-brand-teal"
            : "text-[#a9b7d0] hover:text-white border-l-2 border-transparent"
        }`
      }
    >
      <Icon className="w-5 h-5 shrink-0" />
      <span>{children}</span>
    </NavLink>
  );
}
