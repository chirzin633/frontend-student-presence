import { useAuth } from "../context/AuthContext";
import { useDashboardSummary } from "../hooks/useDashboardSummary";
import PageHeader from "../components/ui/PageHeader";
import { formatDate, ROLE_LABEL } from "../lib/utils";
import { AlertCircle, RefreshCw } from "lucide-react";
import Skeleton from "./../components/ui/Skeleton";
import { errorMessage } from "../lib/api";
import SummaryCards from "./../components/dashboard/SummaryCards";
import AttendanceChart from "../components/dashboard/AttendanceChart";

export default function Dashboard() {
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch, isFetching } =
    useDashboardSummary();

  const isTeacher = user?.role === "teacher";

  const statusRows = data
    ? [
        { label: "Tepat Waktu", color: "bg-brand-teal", value: data.on_time },
        { label: "Terlambat", color: "bg-brand-blue", value: data.late },
        { label: "Sakit", color: "bg-brand-warning", value: data.sick },
        { label: "Izin", color: "bg-brand-purple-2", value: data.permission },
        { label: "Alpa", color: "bg-brand-danger", value: data.absent },
      ]
    : [];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        breadcrumb={["Home", "Dashboard", "Default"]}
      />

      {/* salam + tanggal */}
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-sm text-text-secondary">
            Selamat datang,{" "}
            <span className="text-text-primary font-medium">
              {user?.name ?? "-"}
            </span>{" "}
            <span className="text-xs px-2 py-0.5 rounded bg-dash-border/50 text-text-secondary">
              {ROLE_LABEL[user?.role] ?? user?.role}
            </span>
          </p>

          {data?.date && (
            <p className="text-xs text-text-secondary mt-1">
              Data hari ini: {formatDate(data.date)} (WIB)
            </p>
          )}
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-dash-border text-xs text-text-secondary hover:text-white hover:bg-dash-card transition disabled:opacity-50"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
          Muat ulang
        </button>
      </div>

      {/* loading */}
      {isLoading && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-dash-card rounded p-6">
                <Skeleton className="h-4 w-28 mb-4" />
                <Skeleton className="h-8 w-24 mb-4" />
                <Skeleton className="h-1.5 w-full" />
              </div>
            ))}
          </div>
          <div className="bg-dash-card rounded p-6">
            <Skeleton className="h-4 w-48 mb-4" />
            <Skeleton className="h-72 w-full" />
          </div>
        </>
      )}

      {/* error */}
      {isError && !data && (
        <div className="bg-dash-card rounded p-8 flex flex-col items-center text-center gap-3">
          <AlertCircle className="w-10 h-10 text-brand-danger" />
          <h3 className="text-sm font-medium text-white">
            Gagal memuat data dashboard
          </h3>
          <p className="text-xs text-text-secondary max-w-md">
            {errorMessage(error)}
          </p>
          <button
            onClick={() => refetch()}
            className="mt-2 px-4 py-2 rounded bg-gradient-teal text-white text-sm font-medium"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* data */}
      {data && (
        <>
          {isTeacher && data.total_active_students === 0 && (
            <div className="mb-6 text-sm text-text-secondary bg-dash-card border border-dash-border rounded px-4 py-3">
              Anda belum memiliki penugasan kelas mengajar aktif - data
              kehadiran akan tampil setelah penugasan diberikan oleh
              administrator.
            </div>
          )}

          <SummaryCards summary={data} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <AttendanceChart summary={data} />
            </div>

            {/* ringkasan persentase */}
            <div className=" bg-dash-card rounded p-6 shadow-sm">
              <h3 className="text-sm font-medium text-gray-200 mb-4">
                Persentase Kehadiran
              </h3>
              <div className="flex items-end gap-2 mb-2">
                <span className="text-4xl font-light text-white">
                  {data.attendance_percentage ?? 0}%
                </span>
              </div>
              <p className="text-xs text-text-secondary">
                {data.present} dari {data.total_active_students} siswa aktif
                hadir hari ini.
              </p>

              <div className="mt-6 space-y-3 text-xs">
                {statusRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2 text-text-secondary">
                      <span className={`w-2 h-2 rounded-full ${row.color}`} />
                      {row.label}
                    </span>
                    <span className="text-text-primary">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
