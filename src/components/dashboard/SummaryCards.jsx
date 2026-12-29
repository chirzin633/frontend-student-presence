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

  const pct = (n) => (total > 0 ? Math.round((n / total) * 1000) / 10 : 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
      <StatCard
        title="Total Siswa Aktif"
        value={total}
        percent={100}
        trend="neutral"
        barClassName="bg-gradient-teal"
        hint="Siswa berstatus aktif hari ini"
      />

      <StatCard
        title="Hadir Hari Ini"
        value={present}
        percent={pct(present)}
        trend="up"
        barClassName="bg-gradient-teal"
        hint={`Tepat waktu ${on_time} · Terlambat ${late}`}
      />

      <StatCard
        title="Terlambat"
        value={late}
        percent={pct(late)}
        trend={late > 0 ? "down" : "neutral"}
        barClassName="bg-gradient-purple"
        hint="Scan melewati batas tepat waktu"
      />

      <StatCard
        title="Tidak Hadir"
        value={notPresent}
        percent={pct(notPresent)}
        trend={notPresent > 0 ? "down" : "neutral"}
        barClassName="bg-[#f44236]"
        hint={`Alpa ${absent} · Sakit ${sick} · Izin ${permission}`}
      />
    </div>
  );
}
