import { createBrowserRouter, Navigate } from "react-router";
import Login from "../pages/Login";
import ProtectedRoute from "../components/ProtectedRoute";
import DashboardLayout from "../components/layout/DashboardLayout";
import Dashboard from "../pages/Dashboard";
import NotFound from "../pages/NotFound";
import RoleRoute from "../components/RoleRoute";
import Forbidden from "../pages/Forbidden";
import AcademicYearListPage from "../pages/academic-years/AcademicYearListPage";
import GradeLevelListPage from "../pages/grade-levels/GradeLevelListPage";
import MajorListPage from "../pages/majors/MajorListPage";
import ClassListPage from "../pages/classes/ClassListPage";
import SchoolCalendarListPage from "../pages/school-calendar/SchoolCalendarListPage";
import StudentListPage from "../pages/students/StudentListPage";
import StudentDetailPage from "../pages/students/StudentDetailPage";
import BulkPromotionPage from "../pages/students/BulkPromotionPage";
import TeacherListPage from "../pages/teachers/TeacherListPage";
import AttendanceRecordListPage from "../pages/attendance/AttendanceRecordListPage";
import AttendanceEventListPage from "../pages/attendance/AttendanceEventListPage";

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
      { index: true, element: <Navigate to={"/dashboard"} replace /> },
      { path: "dashboard", element: <Dashboard /> },
      {
        path: "academic-years",
        element: <AcademicYearListPage title="Tahun Ajaran" />,
      },
      {
        path: "grade-levels",
        element: <GradeLevelListPage title="Tingkatan" />,
      },
      { path: "majors", element: <MajorListPage title="Jurusan" /> },
      { path: "classes", element: <ClassListPage title="Kelas" /> },
      {
        path: "school-calendar",
        element: <SchoolCalendarListPage title="Kalender Sekolah" />,
      },
      { path: "students", element: <StudentListPage title="Siswa" /> },
      { path: "students/:id", element: <StudentDetailPage title="Siswa" /> },
      {
        path: "students/bulk-promotion",
        element: (
          <RoleRoute allow="admin">
            <BulkPromotionPage />
          </RoleRoute>
        ),
      },

      {
        path: "teachers",
        element: (
          <RoleRoute allow="admin">
            <TeacherListPage />
          </RoleRoute>
        ),
      },
      {
        path: "attendance-records",
        element: <AttendanceRecordListPage title="Rekap Absensi" />,
      },
      {
        path: "attendance-events",
        element: <AttendanceEventListPage />,
      },
      { path: "reports", element: <Placeholder title="Laporan" /> },
      {
        path: "devices",
        element: (
          <RoleRoute allow="admin">
            <Placeholder title="Perangkat" />
          </RoleRoute>
        ),
      },
      {
        path: "audit",
        element: (
          <RoleRoute allow="admin">
            <Placeholder title="Audit Log" />
          </RoleRoute>
        ),
      },
      {
        path: "school-settings",
        element: <Placeholder title="Pengaturan Sekolah" />,
      },
      { path: "forbidden", element: <Forbidden /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);
