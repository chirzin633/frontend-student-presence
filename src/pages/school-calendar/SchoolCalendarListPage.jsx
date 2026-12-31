import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useDebounce } from "use-debounce";
import { schoolCalendarApi } from "../../api/masterData";
import { confirmAction, showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { CALENDAR_CATEGORY_LABEL, formatDate } from "../../lib/utils";
import PageHeader from "../../components/ui/PageHeader";
import { SelectInput, TextInput } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { Pencil, Plus, PowerOff } from "lucide-react";
import Table from "../../components/ui/Table";
import Pagination from "../../components/ui/Pagination";
import SchoolCalendarFormModal from "./SchoolCalendarFormModal";

export default function SchoolCalendarListPage() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, 400);

  const [category, setCategory] = useState("");
  const [isSchoolDay, setIsSchoolDay] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);

  const params = {
    page,
    per_page: 15,
    search: debouncedSearch,
    category,
    is_school_day: isSchoolDay,
    start_date: startDate,
    end_date: endDate,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["masters", "school-calendar", params],
    queryFn: ({ signal }) => schoolCalendarApi.list(params, signal),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id) => schoolCalendarApi.deactivate(id),
    onSuccess: () => {
      showToast("success", "Entri kalender berhasil dinonaktifkan");
      queryClient.invalidateQueries({
        queryKey: ["masters", "school-calendar"],
      });
    },
    onError: (error) => {
      showError("Gagal menonaktifkan", errorMessage(error));
    },
  });

  function handleSearchChange(e) {
    setSearchInput(e.target.value);
    setPage(1);
  }

  function handleCategoryChange(e) {
    setCategory(e.target.value);
    setPage(1);
  }

  function handleSchoolDayChange(e) {
    setIsSchoolDay(e.target.value);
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

  function handleAddClick() {
    setEditingEntry(null);
    setFormOpen(true);
  }

  function handleEditClick(row) {
    setEditingEntry(row);
    setFormOpen(true);
  }

  async function handleDeactivateClick(row) {
    const isConfirmed = await confirmAction({
      title: "Nonaktifkan entri kalender?",
      text: `"${row.title}" akan dinonaktifkan dan hilang dari daftar.`,
      confirmText: "Ya, nonaktifkan",
      cancelText: "Batal",
    });

    if (!isConfirmed) {
      return;
    }

    deactivateMutation.mutate(row.id);
  }

  const columns = [
    {
      key: "title",
      label: "Judul",
      render: (row) => <span className="font-medium">{row.title}</span>,
    },
    {
      key: "category",
      label: "Kategori",
      render: (row) => CALENDAR_CATEGORY_LABEL[row.category] ?? row.category,
    },
    {
      key: "date_range",
      label: "Tanggal",
      render: (row) => {
        if (row.start_date === row.end_date) {
          return formatDate(row.start_date);
        }
        return `${formatDate(row.start_date)} – ${formatDate(row.end_date)}`;
      },
    },
    {
      key: "is_school_day",
      label: "Hari Sekolah",
      render: (row) => (row.is_school_day ? "Ya" : "Tidak"),
    },
    ...(isAdmin
      ? [
          {
            key: "actions",
            label: "Aksi",
            align: "right",
            render: (row) => (
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEditClick(row)}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  loading={
                    deactivateMutation.isPending &&
                    deactivateMutation.variables === row.id
                  }
                  onClick={() => handleDeactivateClick(row)}
                >
                  <PowerOff className="w-3.5 h-3.5" />
                  Nonaktifkan
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div>
      <PageHeader
        title="Kalender Sekolah"
        breadcrumb={["Home", "Data Master", "Kalender Sekolah"]}
      />

      <div className="bg-dash-card rounded shadow-sm">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-dash-border">
          <TextInput
            placeholder="Cari judul atau deskripsi..."
            value={searchInput}
            onChange={handleSearchChange}
            className="w-full max-w-xs"
          />

          <SelectInput
            value={category}
            onChange={handleCategoryChange}
            className="w-full max-w-45"
          >
            <option value="">Semua Kategori</option>
            {Object.entries(CALENDAR_CATEGORY_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectInput>

          <SelectInput
            value={isSchoolDay}
            onChange={handleSchoolDayChange}
            className="w-full max-w-37.5"
          >
            <option value="">Semua Hari</option>
            <option value="true">Hari Sekolah</option>
            <option value="false">Bukan Hari Sekolah</option>
          </SelectInput>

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

          {isAdmin && (
            <Button variant="teal" onClick={handleAddClick} className="ml-auto">
              <Plus className="w-4 h-4" />
              Tambah
            </Button>
          )}
        </div>

        <Table
          columns={columns}
          rows={data?.data ?? []}
          isLoading={isLoading}
          error={isError ? error : null}
          onRetry={refetch}
          emptyText="Belum ada entri kalender."
        />

        <Pagination meta={data?.meta} onPageChange={setPage} />
      </div>

      <SchoolCalendarFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        entry={editingEntry}
      />
    </div>
  );
}
