import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDebounce } from "use-debounce";
import { teachersApi } from "../../api/teachers";
import { confirmAction, showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import {
  BookOpen,
  KeyRound,
  Pencil,
  Plus,
  Power,
  PowerOff,
  UserCheck,
} from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { SelectInput, TextInput } from "../../components/ui/Input";
import Table from "../../components/ui/Table";
import Pagination from "../../components/ui/Pagination";
import TeacherFormModal from "./TeacherFormModal";
import ResetPasswordModal from "./ResetPasswordModal";
import AssignTeacherModal from "./AssignTeacherModal";
import AssignHomeroomModal from "./AssignHomeroomModal";

export default function TeacherListPage() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, 400);
  const [isActive, setIsActive] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const [resetPasswordTeacher, setResetPasswordTeacher] = useState(null);
  const [assignTeacherOpen, setAssignTeacherOpen] = useState(false);
  const [assignHomeroomOpen, setAssignHomeroomOpen] = useState(false);

  const params = {
    page,
    per_page: 15,
    search: debouncedSearch,
    is_active: isActive,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["teachers", params],
    queryFn: ({ signal }) => teachersApi.list(params, signal),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id) => teachersApi.deactivate(id),
    onSuccess: () => {
      showToast("success", "Akun guru dinonaktifkan");
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
    },
    onError: (error) => showError("Gagal menonaktifkan", errorMessage(error)),
  });

  const reactivateMutation = useMutation({
    mutationFn: (id) => teachersApi.reactivate(id),
    onSuccess: () => {
      showToast("success", "Akun guru diaktifkan");
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
    },
    onError: (error) => showError("Gagal mengaktifkan", errorMessage(error)),
  });

  function handleSearchChange(e) {
    setSearchInput(e.target.value);
    setPage(1);
  }

  function handleActiveChange(e) {
    setIsActive(e.target.value);
    setPage(1);
  }

  function handleAddClick() {
    setEditingTeacher(null);
    setFormOpen(true);
  }

  function handleEditClick(row) {
    setEditingTeacher(row);
    setFormOpen(true);
  }

  function handleResetPasswordClick(row) {
    setResetPasswordTeacher(row);
    setResetPasswordOpen(true);
  }

  async function handleDeactivateClick(row) {
    const isConfirmed = await confirmAction({
      title: "Nonaktifkan akun guru?",
      text: `${row.name} tidak bisa login lagi.`,
      confirmText: "Ya, nonaktifkan",
      cancelText: "Batal",
    });
    if (!isConfirmed) return;
    deactivateMutation.mutate(row.id);
  }

  async function handleReactivateClick(row) {
    const isConfirmed = await confirmAction({
      title: "Aktifkan akun guru?",
      text: `${row.name} bisa login kembali.`,
      confirmText: "Ya, aktifkan",
      cancelText: "Batal",
      confirmButtonColor: "#04a9f5",
    });
    if (!isConfirmed) return;
    reactivateMutation.mutate(row.id);
  }

  const columns = [
    {
      key: "name",
      label: "Nama",
      render: (row) => <span className="font-medium">{row.name}</span>,
    },
    { key: "email", label: "Email", render: (row) => row.email },
    {
      key: "is_active",
      label: "Status",
      render: (row) => <Badge active={row.is_active} />,
    },
    {
      key: "actions",
      label: "Aksi",
      align: "right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEditClick(row)}
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleResetPasswordClick(row)}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Reset Password
          </Button>
          {row.is_active ? (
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
          ) : (
            <Button
              variant="teal"
              size="sm"
              loading={
                reactivateMutation.isPending &&
                reactivateMutation.variables === row.id
              }
              onClick={() => handleReactivateClick(row)}
            >
              <Power className="w-3.5 h-3.5" />
              Aktifkan
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Guru" breadcrumb={["Home", "Akademik", "Guru"]} />

      <div className="bg-dash-card rounded shadow-sm">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-dash-border">
          <TextInput
            placeholder="Cari nama atau email..."
            value={searchInput}
            onChange={handleSearchChange}
            className="w-full max-w-xs"
          />

          <SelectInput
            value={isActive}
            onChange={handleActiveChange}
            className="w-full max-w-37.5"
          >
            <option value="">Semua Status</option>
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </SelectInput>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setAssignTeacherOpen(true)}
            >
              <BookOpen className="w-4 h-4" />
              Tugaskan Mengajar
            </Button>

            <Button
              variant="outline"
              onClick={() => setAssignHomeroomOpen(true)}
            >
              <UserCheck className="w-4 h-4" />
              Tugaskan Wali Kelas
            </Button>

            <Button variant="teal" onClick={handleAddClick}>
              <Plus className="w-4 h-4" />
              Tambah Guru
            </Button>
          </div>
        </div>

        <Table
          columns={columns}
          rows={data?.data ?? []}
          isLoading={isLoading}
          error={isError ? error : null}
          onRetry={refetch}
          emptyText="Belum ada guru."
        />

        <Pagination meta={data?.meta} onPageChange={setPage} />
      </div>

      <TeacherFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        teacher={editingTeacher}
      />

      <ResetPasswordModal
        isOpen={resetPasswordOpen}
        onClose={() => setResetPasswordOpen(false)}
        teacher={resetPasswordTeacher}
      />

      <AssignTeacherModal
        isOpen={assignTeacherOpen}
        onClose={() => setAssignTeacherOpen(false)}
      />

      <AssignHomeroomModal
        isOpen={assignHomeroomOpen}
        onClose={() => setAssignHomeroomOpen(false)}
      />
    </div>
  );
}
