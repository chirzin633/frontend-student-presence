import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { attendanceEventsApi } from "../../api/attendanceEvents";
import { classesApi } from "../../api/masterData";
import { EVENT_TYPE_LABEL, formatDateTime } from "../../lib/utils";
import PageHeader from "../../components/ui/PageHeader";
import { SelectInput, TextInput } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { Plus } from "lucide-react";
import Table from "../../components/ui/Table";
import Pagination from "../../components/ui/Pagination";
import AttendanceEventFormModal from "./AttendanceEventFormModal";

export default function AttendanceEventListPage() {
  const [page, setPage] = useState(1);

  // filter
  const [type, setType] = useState("");
  const [date, setDate] = useState("");
  const [classId, setClassId] = useState("");

  const [formOpen, setFormOpen] = useState(false);

  const params = {
    page,
    per_page: 15,
    type,
    date,
    class_id: classId,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["attendance-events", params],
    queryFn: ({ signal }) => attendanceEventsApi.list(params, signal),
  });

  const { data: classesData } = useQuery({
    queryKey: ["masters", "classes", "all"],
    queryFn: ({ signal }) => classesApi.list({ per_page: 100 }, signal),
  });

  function handleTypeChange(e) {
    setType(e.target.value);
    setPage(1);
  }

  function handleDateChange(e) {
    setDate(e.target.value);
    setPage(1);
  }

  function handleClassChange(e) {
    setClassId(e.target.value);
    setPage(1);
  }

  const columns = [
    {
      key: "event_at",
      label: "Waktu Kejadian",
      render: (row) => formatDateTime(row.event_at),
    },
    {
      key: "student",
      label: "Siswa",
      render: (row) => (
        <div>
          <p className="text-text-primary font-medium">
            {row.student?.name ?? "-"}
          </p>
          <p className="text-xs text-text-secondary">
            {row.student?.nis ?? "-"}
          </p>
        </div>
      ),
    },
    {
      key: "class",
      label: "Kelas",
      render: (row) => row.class?.name ?? "-",
    },
    {
      key: "type",
      label: "Jenis",
      render: (row) => (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-medium ${typeBadgeClass(row.type)}`}
        >
          {EVENT_TYPE_LABEL[row.type] ?? row.type}
        </span>
      ),
    },
    {
      key: "dismissal_reason",
      label: "Alasan Pulang",
      render: (row) => {
        if (row.dismissal_reason === "sick") return "Sakit";
        if (row.dismissal_reason === "permission") return "Izin";
        return "-";
      },
    },
    {
      key: "recorded_by",
      label: "Dicatat Oleh",
      render: (row) => row.recorded_by?.name ?? "-",
    },
    {
      key: "notes",
      label: "Catatan",
      render: (row) => row.notes ?? "-",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Pulang Awal & Insiden"
        breadcrumb={["Home", "Absensi", "Pulang Awal & Insiden"]}
      />

      <div className="bg-dash-card rounded shadow-sm">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-dash-border">
          <SelectInput
            value={type}
            onChange={handleTypeChange}
            className="w-full max-w-50"
          >
            <option value="">Semua Jenis</option>
            {Object.entries(EVENT_TYPE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectInput>

          <TextInput
            type="date"
            value={date}
            onChange={handleDateChange}
            className="w-full max-w-37.5"
          />

          <SelectInput
            value={classId}
            onChange={handleClassChange}
            className="w-full max-w-45"
          >
            <option value="">Semua Kelas</option>
            {(classesData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.display_name}
              </option>
            ))}
          </SelectInput>

          <Button
            variant="teal"
            onClick={() => setFormOpen(true)}
            className="ml-auto"
          >
            <Plus className="w-4 h-4" />
            Catat Event
          </Button>
        </div>

        <Table
          columns={columns}
          rows={data?.data ?? []}
          isLoading={isLoading}
          error={isError ? error : null}
          onRetry={refetch}
          emptyText="Belum ada event kehadiran."
        />

        <Pagination meta={data?.meta} onPageChange={setPage} />
      </div>

      <AttendanceEventFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}

function typeBadgeClass(type) {
  if (type === "early_dismissal") {
    return "bg-brand-warning/15 text-brand-warning border-brand-warning/30";
  }
  if (type === "left_without_permission") {
    return "bg-brand-danger/15 text-brand-danger border-brand-danger/30";
  }
  return "bg-brand-purple-2/15 text-brand-purple-2 border-brand-purple-2/30";
}
