import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { studentsApi } from "../../api/students";
import { confirmAction, showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import ContactFormModal from "./ContactFormModal";

export default function StudentContactsTab(props) {
  const { studentId } = props;
  const queryClient = useQueryClient();

  const [formOpen, setFormOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["students", "contacts", studentId],
    queryFn: ({ signal }) => studentsApi.listContacts(studentId, signal),
  });

  const deleteMutation = useMutation({
    mutationFn: (contactId) => studentsApi.deleteContact(studentId, contactId),
    onSuccess: () => {
      showToast("success", "Kontak dihapus");
      queryClient.invalidateQueries({
        queryKey: ["students", "contacts", studentId],
      });
    },
    onError: (error) => showError("Gagal menghapus", errorMessage(error)),
  });

  function handleAddClick() {
    setEditingContact(null);
    setFormOpen(true);
  }

  function handleEditClick(row) {
    setEditingContact(row);
    setFormOpen(true);
  }

  async function handleDeleteClick(row) {
    const isConfirmed = await confirmAction({
      title: "Hapus kontak?",
      text: `Kontak "${row.full_name}" akan dihapus permanen.`,
      confirmText: "Ya, hapus",
      cancelText: "Batal",
    });
    if (!isConfirmed) {
      return;
    }
    deleteMutation.mutate(row.id);
  }

  const columns = [
    {
      key: "full_name",
      label: "Nama",
      render: (row) => <span className="font-medium">{row.full_name}</span>,
    },
    {
      key: "relationship",
      label: "Hubungan",
      render: (row) => row.relationship,
    },
    {
      key: "phone_number",
      label: "Telepon",
      render: (row) => row.phone_number ?? "-",
    },
    {
      key: "is_primary",
      label: "Utama",
      render: (row) =>
        row.is_primary ? (
          <span className="inline-flex items-center gap-1 text-brand-teal">
            <Star className="w-3.5 h-3.5 fill-current" />
            Utama
          </span>
        ) : (
          "-"
        ),
    },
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
              deleteMutation.isPending && deleteMutation.variables === row.id
            }
            onClick={() => handleDeleteClick(row)}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="text-sm font-medium text-gray-200">Kontak Siswa</h3>
        <Button variant="teal" size="sm" onClick={handleAddClick}>
          <Plus className="w-4 h-4" />
          Tambah Kontak
        </Button>
      </div>

      <div className="bg-dash-card rounded shadow-sm">
        <Table
          columns={columns}
          rows={data ?? []}
          isLoading={isLoading}
          error={isError ? error : null}
          onRetry={refetch}
          emptyText="Belum ada kontak."
        />
      </div>

      <ContactFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        studentId={studentId}
        contact={editingContact}
      />
    </div>
  );
}
