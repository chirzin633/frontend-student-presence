import StatCard from "../ui/StatCard";

export default function SummaryCards({ summary }) {
  const {
    total_active_students,
    present,
    on_time,
    late,
    absent,
    sick,
    permission,
  } = summary;

  const notPresent = absent + sick + permission;
  const total = total_active_students || 0;

  function toPercent(count, total) {
    if (total === 0) {
      return 0;
    }
    return Math.round((count / total) * 1000) / 10;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
      <StatCard
        title="Total Siswa Aktif"
        value={total}
        trend="neutral"
        barClassName="bg-gradient-teal"
        hint="Siswa berstatus aktif hari ini"
      />

      <StatCard
        title="Hadir Hari Ini"
        value={present}
        percent={toPercent(present, total)}
        trend="up"
        barClassName="bg-gradient-teal"
        hint={`Tepat waktu ${on_time} · Terlambat ${late}`}
      />

      <StatCard
        title="Terlambat"
        value={late}
        percent={toPercent(late, total)}
        trend={late > 0 ? "down" : "neutral"}
        barClassName="bg-gradient-purple"
        hint="Scan melewati batas tepat waktu"
      />

      <StatCard
        title="Tidak Hadir"
        value={notPresent}
        percent={toPercent(notPresent, total)}
        trend={notPresent > 0 ? "down" : "neutral"}
        barClassName="bg-[#f44236]"
        hint={`Alpa ${absent} · Sakit ${sick} · Izin ${permission}`}
      />
    </div>
  );
}
