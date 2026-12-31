import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useDebounce } from "use-debounce";
import { academicYearsApi } from "../../api/masterData";
import { confirmAction, showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Button from "../../components/ui/Button";
import { Pencil, Plus, PowerOff } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { TextInput } from "../../components/ui/Input";
import Table from "../../components/ui/Table";
import Pagination from "../../components/ui/Pagination";
import AcademicYearFormModal from "./AcademicYearFormModal";
import { formatDate } from "../../lib/utils";
import Badge from "../../components/ui/Badge";
import { useAuth } from "../../context/AuthContext";

export default function AcademicYearListPage() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, 400);

  const [formOpen, setFormOpen] = useState(false);
  const [editingYear, setEditingYear] = useState(null);

  const params = {
    page,
    per_page: 15,
    search: debouncedSearch,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["masters", "academic-years", params],
    queryFn: ({ signal }) => academicYearsApi.list(params, signal),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id) => academicYearsApi.deactivate(id),
    onSuccess: () => {
      showToast("success", "Tahun ajaran berhasil dinonaktifkan.");
      queryClient.invalidateQueries({
        queryKey: ["masters", "academic-years"],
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

  function handleAddClick() {
    setEditingYear(null);
    setFormOpen(true);
  }

  function handleEditClick(row) {
    setEditingYear(row);
    setFormOpen(true);
  }

  async function handleDeactivateClick(row) {
    const isConfirmed = await confirmAction({
      title: "Nonaktifkan tahun ajaran?",
      text: `Tahun ajaran "${row.name}" akan dinonaktifkan.`,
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
      key: "name",
      label: "Nama",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: "start_date",
      label: "Tanggal Mulai",
      render: (row) => formatDate(row.start_date),
    },
    {
      key: "end_date",
      label: "Tanggal Selesai",
      render: (row) => formatDate(row.end_date),
    },
    {
      key: "is_active",
      label: "Status",
      render: (row) => <Badge active={row.is_active} />,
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
                {row.is_active && (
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
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div>
      <PageHeader
        title="Tahun Ajaran"
        breadcrumb={["Home", "Data Master", "Tahun Ajaran"]}
      />

      <div className="bg-dash-card rounded shadow-sm">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-dash-border">
          <TextInput
            placeholder="Cari nama tahun ajaran..."
            value={searchInput}
            onChange={handleSearchChange}
            className="w-full max-w-xs"
          />
          {isAdmin && (
            <Button variant="teal" onClick={handleAddClick}>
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
          emptyText="Belum ada tahun ajaran."
        />

        <Pagination meta={data?.meta} onPageChange={setPage} />
      </div>

      <AcademicYearFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        academicYear={editingYear}
      />
    </div>
  );
}
