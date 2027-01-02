import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "use-debounce";
import { attendanceApi } from "../../api/attendance";
import { classesApi } from "../../api/masterData";
import {
  ARRIVAL_STATUS_LABEL,
  ATTENDANCE_STATUS_LABEL,
  formatDate,
  formatDateTime,
} from "../../lib/utils";
import Button from "../../components/ui/Button";
import { Plus, Wrench } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { SelectInput, TextInput } from "../../components/ui/Input";
import Table from "../../components/ui/Table";
import Pagination from "../../components/ui/Pagination";
import ManualAttendanceModal from "./ManualAttendanceModal";
import CorrectionModal from "./CorrectionModal";

export default function AttendanceRecordListPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, 400);

  // filter
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [classId, setClassId] = useState("");
  const [status, setStatus] = useState("");

  const [manualOpen, setManualOpen] = useState(false);
  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const params = {
    page,
    per_page: 15,
    search: debouncedSearch,
    start_date: startDate,
    end_date: endDate,
    class_id: classId,
    attendance_status: status,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["attendance-records", params],
    queryFn: ({ signal }) => attendanceApi.list(params, signal),
  });

  const { data: classesData } = useQuery({
    queryKey: ["masters", "classes", "all"],
    queryFn: ({ signal }) => classesApi.list({ per_page: 100 }, signal),
  });

  function handleSearchChange(e) {
    setSearchInput(e.target.value);
    setPage(1);
  }

  function handleStartDateChange(e) {
    setStartDate(e.target.value);
    setPage(1);
  }

  function handleEndDateChange(e) {
    setEndDate(e.target.value);
    setPage(1);
  }

  function handleClassChange(e) {
    setClassId(e.target.value);
    setPage(1);
  }

  function handleStatusChange(e) {
    setStatus(e.target.value);
    setPage(1);
  }

  function handleCorrectionClick(row) {
    setSelectedRecord(row);
    setCorrectionOpen(true);
  }

  const columns = [
    {
      key: "attendance_date",
      label: "Tanggal",
      render: (row) => formatDate(row.attendance_date),
    },
    {
      key: "student_name",
      label: "Siswa",
      render: (row) => (
        <div>
          <p className="text-text-primary font-medium">{row.student_name}</p>
          <p className="text-xs text-text-secondary">{row.nis}</p>
        </div>
      ),
    },
    {
      key: "class_name",
      label: "Kelas",
      render: (row) => row.class_name ?? "-",
    },
    {
      key: "attendance_status",
      label: "Status",
      render: (row) => (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-medium ${statusBadgeClass(row.attendance_status)}`}
        >
          {ATTENDANCE_STATUS_LABEL[row.attendance_status] ??
            row.attendance_status}
        </span>
      ),
    },
    {
      key: "arrival_status",
      label: "Kedatangan",
      render: (row) => ARRIVAL_STATUS_LABEL[row.arrival_status] ?? "-",
    },
    {
      key: "scanned_at",
      label: "Waktu Scan",
      render: (row) => (row.scanned_at ? formatDateTime(row.scanned_at) : "-"),
    },
    {
      key: "actions",
      label: "Aksi",
      align: "right",
      render: (row) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleCorrectionClick(row)}
        >
          <Wrench className="w-3.5 h-3.5" />
          Koreksi
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Rekap Absensi"
        breadcrumb={["Home", "Absensi", "Rekap Absensi"]}
      />

      <div className="bg-dash-card rounded shadow-sm">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-dash-border">
          <TextInput
            placeholder="Cari nama, NIS, atau barcode..."
            value={searchInput}
            onChange={handleSearchChange}
            className="w-full max-w-xs"
          />

          <TextInput
            type="date"
            value={startDate}
            onChange={handleStartDateChange}
            className="w-full max-w-37.5"
          />

          <TextInput
            type="date"
            value={endDate}
            onChange={handleEndDateChange}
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

          <SelectInput
            value={status}
            onChange={handleStatusChange}
            className="w-full max-w-37.5"
          >
            <option value="">Semua Status</option>
            {Object.entries(ATTENDANCE_STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectInput>

          <Button
            variant="teal"
            onClick={() => setManualOpen(true)}
            className="ml-auto"
          >
            <Plus className="w-4 h-4" />
            Input Sakit/Izin
          </Button>
        </div>

        <Table
          columns={columns}
          rows={data?.data ?? []}
          isLoading={isLoading}
          error={isError ? error : null}
          onRetry={refetch}
          emptyText="Belum ada record absensi."
        />

        <Pagination meta={data?.meta} onPageChange={setPage} />
      </div>

      <ManualAttendanceModal
        isOpen={manualOpen}
        onClose={() => setManualOpen(false)}
      />

      <CorrectionModal
        isOpen={correctionOpen}
        onClose={() => setCorrectionOpen(false)}
        record={selectedRecord}
      />
    </div>
  );
}

function statusBadgeClass(status) {
  if (status === "present")
    return "bg-brand-teal/15 text-brand-teal border-brand-teal/30";
  if (status === "sick")
    return "bg-brand-warning/15 text-brand-warning border-brand-warning/30";
  if (status === "permission")
    return "bg-brand-purple-2/15 text-brand-purple-2 border-brand-purple-2/30";
  return "bg-brand-danger/15 text-brand-danger border-brand-danger/30";
}
