import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useDebounce } from "use-debounce";
import {
  academicYearsApi,
  classesApi,
  gradeLevelsApi,
  majorsApi,
} from "../../api/masterData";
import { confirmAction, showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Button from "../../components/ui/Button";
import { Pencil, Plus, PowerOff } from "lucide-react";
import Badge from "../../components/ui/Badge";
import PageHeader from "../../components/ui/PageHeader";
import { SelectInput, TextInput } from "../../components/ui/Input";
import Table from "../../components/ui/Table";
import Pagination from "../../components/ui/Pagination";
import ClassFormModal from "./ClassFormModal";
import { useAuth } from "../../context/AuthContext";

export default function ClassListPage() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, 400);

  // filter dropdown
  const [academicYearId, setAcademicYearId] = useState("");
  const [gradeLevelId, setGradeLevelId] = useState("");
  const [majorId, setMajorId] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);

  const params = {
    page,
    per_page: 15,
    search: debouncedSearch,
    academic_year_id: academicYearId,
    grade_level_id: gradeLevelId,
    major_id: majorId,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["masters", "classes", params],
    queryFn: ({ signal }) => classesApi.list(params, signal),
  });

  const { data: academicYearsData } = useQuery({
    queryKey: ["masters", "academic-years", "all"],
    queryFn: ({ signal }) => academicYearsApi.list({ per_page: 100 }, signal),
  });

  const { data: gradeLevelsData } = useQuery({
    queryKey: ["masters", "grade-levels", "all"],
    queryFn: ({ signal }) => gradeLevelsApi.list({ per_page: 100 }, signal),
  });

  const { data: majorsData } = useQuery({
    queryKey: ["masters", "majors", "all"],
    queryFn: ({ signal }) => majorsApi.list({ per_page: 100 }, signal),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id) => classesApi.deactivate(id),
    onSuccess: () => {
      showToast("success", "Kelas berhasil dinonaktifkan");
      queryClient.invalidateQueries({ queryKey: ["masters", "classes"] });
    },
    onError: (error) => {
      showError("Gagal menonaktifkan", errorMessage(error));
    },
  });

  function handleSearchChange(e) {
    setSearchInput(e.target.value);
    setPage(1);
  }

  function handleAcademicYearChange(e) {
    setAcademicYearId(e.target.value);
    setPage(1);
  }

  function handleGradeLevelChange(e) {
    setGradeLevelId(e.target.value);
    setPage(1);
  }

  function handleMajorChange(e) {
    setMajorId(e.target.value);
    setPage(1);
  }

  function handleAddClick() {
    setEditingClass(null);
    setFormOpen(true);
  }

  function handleEditClick(row) {
    setEditingClass(row);
    setFormOpen(true);
  }

  async function handleDeactivateClick(row) {
    const isConfirmed = await confirmAction({
      title: "Nonaktifkan kelas?",
      text: `Kelas "${row.display_name}" akan dinonaktifkan.`,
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
      key: "display_name",
      label: "Nama Kelas",
      render: (row) => <span className="font-medium">{row.display_name}</span>,
    },
    {
      key: "academic_year",
      label: "Tahun Ajaran",
      render: (row) => row.academic_year?.name ?? "-",
    },
    {
      key: "grade_level",
      label: "Tingkatan",
      render: (row) => row.grade_level?.name ?? "-",
    },
    {
      key: "major",
      label: "Jurusan",
      render: (row) => row.major?.name ?? "-",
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
      <PageHeader title="Kelas" breadcrumb={["Home", "Data Master", "Kelas"]} />

      <div className="bg-dash-card rounded shadow-sm">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-dash-border">
          <TextInput
            placeholder="Cari kelas..."
            value={searchInput}
            onChange={handleSearchChange}
            className="w-full max-w-xs"
          />

          <SelectInput
            value={academicYearId}
            onChange={handleAcademicYearChange}
            className="w-full max-w-45"
          >
            <option value="">Semua Tahun Ajaran</option>
            {(academicYearsData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </SelectInput>

          <SelectInput
            value={gradeLevelId}
            onChange={handleGradeLevelChange}
            className="w-full max-w-37.5"
          >
            <option value="">Semua Tingkatan</option>
            {(gradeLevelsData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </SelectInput>

          <SelectInput
            value={majorId}
            onChange={handleMajorChange}
            className="w-full max-w-37.5"
          >
            <option value="">Semua Jurusan</option>
            {(majorsData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </SelectInput>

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
          emptyText="Belum ada kelas."
        />

        <Pagination meta={data?.meta} onPageChange={setPage} />
      </div>

      <ClassFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        classGroup={editingClass}
      />
    </div>
  );
}
