import { useMemo } from "react";
import Chart from "react-apexcharts";

export default function AttendanceChart({ summary }) {
  const { on_time, late, sick, permission, absent } = summary;

  const series = useMemo(
    () => [on_time, late, sick, permission, absent],
    [on_time, late, sick, permission, absent],
  );

  const total = series.reduce((a, b) => a + b, 0);

  const options = useMemo(
    () => ({
      chart: {
        type: "donut",
        background: "transparent",
        foreColor: "#94a3b8",
        fontFamily: "Open Sans, Inter, sans-serif",
        toolbar: { show: false },
      },
      labels: ["Tepat Waktu", "Terlambat", "Sakit", "Izin", "Alpa"],
      colors: ["#1de9b6", "#04a9f5", "#f4c22b", "#a389d4", "#f44236"],
      stroke: { colors: ["#2c2e30"], width: 2 },
      dataLabels: { enabled: false },
      legend: {
        position: "bottom",
        fontSize: "12px",
        labels: { colors: "#94a3b8" },
        markers: { size: 5 },
        itemMargin: { horizontal: 8, vertical: 4 },
      },
      plotOptions: {
        pie: {
          donut: {
            size: "68%",
            labels: {
              show: true,
              name: { fontSize: "12px", color: "#94a3b8" },
              value: {
                fontSize: "22px",
                fontWeight: 300,
                color: "#e2e8f0",
                formatter: (val) => val,
              },
              total: {
                show: true,
                label: "Total",
                color: "#94a3b8",
                formatter: () => total,
              },
            },
          },
        },
      },
      tooltip: {
        theme: "dark",
        y: { formatter: (v) => `${v} siswa` },
      },
    }),
    [total],
  );

  return (
    <div className="bg-dash-card rounded p-6 shadow-sm">
      <h3 className="text-sm font-medium text-gray-200 mb-4">
        Komposisi Kehadiran Hari Ini
      </h3>
      {total === 0 ? (
        <div className="h-72 flex items-center justify-center text-sm text-text-secondary">
          Belum ada data kehadiran hari ini.
        </div>
      ) : (
        <Chart options={options} series={series} type="donut" height={300} />
      )}
    </div>
  );
}
