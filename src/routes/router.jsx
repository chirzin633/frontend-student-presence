import { createBrowserRouter } from "react-router";
import Login from "../pages/Login";
import ProtectedRoute from "../components/ProtectedRoute";
import DashboardLayout from "../components/layout/DashboardLayout";
import Dashboard from "../pages/Dashboard";
import NotFound from "../pages/NotFound";

function Placeholder({ title }) {
  return (
    <div>
      <h1 className="text-lg font-medium text-white">{title}</h1>
      <p className="text-sm text-text-secondary mt-2">
        Halaman ini akan dibuat pada langkah berikutnya.
      </p>
    </div>
  );
}

export const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "academic-years", element: <Placeholder title="Tahun Ajaran" /> },
      { path: "grade-levels", element: <Placeholder title="Tingkatan" /> },
      { path: "majors", element: <Placeholder title="Jurusan" /> },
      { path: "classes", element: <Placeholder title="Kelas" /> },
      {
        path: "school-calendar",
        element: <Placeholder title="Kalender Sekolah" />,
      },
      { path: "students", element: <Placeholder title="Siswa" /> },
      { path: "teachers", element: <Placeholder title="Guru" /> },
      {
        path: "attendance-records",
        element: <Placeholder title="Rekap Absensi" />,
      },
      {
        path: "attendance-events",
        element: <Placeholder title="Pulang Awal & Insiden" />,
      },
      { path: "reports", element: <Placeholder title="Laporan" /> },
      { path: "devices", element: <Placeholder title="Perangkat" /> },
      { path: "audit", element: <Placeholder title="Audit Log" /> },
      {
        path: "school-settings",
        element: <Placeholder title="Pengaturan Sekolah" />,
      },
    ],
  },
  { path: "*", element: <NotFound /> },
]);
