const BULAN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function formatDate(dateStr) {
  if (!dateStr) {
    return "-";
  }

  const [y, m, d] = String(dateStr).split("-");

  if (!y || !m || !d) {
    return dateStr;
  }

  return `${Number(d)} ${BULAN[Number(m) - 1]} ${y}`;
}

export function formatDateTime(iso) {
  if (!iso) {
    return "-";
  }

  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) {
    return iso;
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(dt);

  const get = (type) => parts.find((p) => p.type === type)?.value;
  const d = get("day");
  const m = BULAN[Number(get("month")) - 1];
  const y = get("year");
  const hh = get("hour") === "24" ? "00" : get("hour");
  const mm = get("minute");

  return `${d} ${m} ${y} ${hh}:${mm}`;
}

export const ATTENDANCE_STATUS_LABEL = {
  present: "Hadir",
  sick: "Sakit",
  permission: "Izin",
  absent: "Alpa",
};

export const ARRIVAL_STATUS_LABEL = {
  on_time: "Tepat Waktu",
  late: "Terlambat",
  na: "—",
};

export const ROLE_LABEL = {
  admin: "Administrator",
  teacher: "Guru",
};

export const EVENT_TYPE_LABEL = {
  early_dismissal: "Pulang Awal",
  left_without_permission: "Pergi Tanpa Izin",
  other_incident: "Insiden Lain",
};

export const CALENDAR_CATEGORY_LABEL = {
  national_holiday: "Libur Nasional",
  collective_leave: "Cuti Bersama",
  school_holiday: "Libur Sekolah",
  school_activity: "Kegiatan Sekolah",
  special_holiday: "Libur Khusus",
};

export const BULK_OUTCOME_LABEL = {
  promoted: "Naik Kelas",
  retained: "Tinggal Kelas",
  graduated: "Lulus",
  withdrawn: "Keluar",
};

// bangun query string dari objek, buang nilai kosong / null
export function buildQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === "" || value === null || value === undefined) {
      return;
    }

    query.append(key, value);
  });

  return query.toString();
}
