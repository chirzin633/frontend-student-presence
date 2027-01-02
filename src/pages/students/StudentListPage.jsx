import { useState } from "react";
import { useNavigate } from "react-router";
import { useDebounce } from "use-debounce";
import { useQuery } from "@tanstack/react-query";
import { studentsApi } from "../../api/students";
import { classesApi } from "../../api/masterData";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import {
  ArrowUpDown,
  Download,
  Eye,
  FileDown,
  FileSpreadsheet,
  Pencil,
  Plus,
  Upload,
} from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { SelectInput, TextInput } from "../../components/ui/Input";
import Table from "../../components/ui/Table";
import Pagination from "../../components/ui/Pagination";
import { useAuth } from "../../context/AuthContext";
import StudentFormModal from "./StudentFormModal";
import { confirmAction, showError } from "../../lib/alert";
import { triggerBlobDownload } from "../../lib/download";
import { blobErrorMessage } from "../../lib/api";
import ImportStudentsModal from "./ImportStudentsModal";
import BulkUpdateStudentsModal from "./BulkUpdateStudentsModal";

export default function StudentListPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, 400);

  const [isActive, setIsActive] = useState("");
  const [classId, setClassId] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloadingClass, setIsDownloadingClass] = useState(false);

  const [importOpen, setImportOpen] = useState(false);
  const [bulkUpdateOpen, setBulkUpdateOpen] = useState(false);

  const params = {
    page,
    per_page: 15,
    search: debouncedSearch,
    is_active: isActive,
    class_id: classId,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["students", params],
    queryFn: ({ signal }) => studentsApi.list(params, signal),
  });

  const { data: classesData } = useQuery({
    queryKey: ["masters", "classes", "all"],
    queryFn: ({ signal }) => classesApi.list({ per_page: 100 }, signal),
  });

  async function handleDownloadClassCards() {
    if (!classId) {
      showError(
        "Pilih kelas dulu",
        "Filter kelas harus dipilih untuk unduh kartu per kelas.",
      );
      return;
    }

    setIsDownloadingClass(true);
    try {
      const res = await studentsApi.downloadClassCards(classId);
      triggerBlobDownload(res, `kartu-pelajar-kelas-${classId}.pdf`);
    } catch (error) {
      showError("Gagal mengunduh", await blobErrorMessage(error));
    } finally {
      setIsDownloadingClass(false);
    }
  }

  async function handleDownloadAllCards() {
    const isConfirmed = await confirmAction({
      title: "Unduh semua kartu pelajar?",
      text: "PDF berisi semua siswa aktif. Proses bisa memakan waktu.",
      confirmText: "Ya, unduh",
      cancelText: "Batal",
      confirmButtonColor: "#04a9f5",
    });
    if (!isConfirmed) return;

    setIsDownloading(true);
    try {
      const res = await studentsApi.downloadAllCards();
      triggerBlobDownload(res, "kartu-pelajar-semua-siswa.pdf");
    } catch (error) {
      showError("Gagal mengunduh", await blobErrorMessage(error));
    } finally {
      setIsDownloading(false);
    }
  }

  function handleSearchChange(e) {
    setSearchInput(e.target.value);
    setPage(1);
  }

  function handleAddClick() {
    setEditingStudent(null);
    setFormOpen(true);
  }

  function handleEditClick(row) {
    setEditingStudent(row);
    setFormOpen(true);
  }

  function handleActiveChange(e) {
    setIsActive(e.target.value);
    setPage(1);
  }

  function handleClassChange(e) {
    setClassId(e.target.value);
    setPage(1);
  }

  function handleViewClick(row) {
    navigate(`/students/${row.id}`);
  }

  const columns = [
    {
      key: "nis",
      label: "NIS",
      render: (row) => <span className="font-medium">{row.nis}</span>,
    },
    {
      key: "full_name",
      label: "Nama",
      render: (row) => row.full_name,
    },
    {
      key: "current_class",
      label: "Kelas",
      render: (row) => row.current_class?.name ?? "-",
    },
    {
      key: "active_barcode",
      label: "Barcode",
      render: (row) => row.active_barcode?.value ?? "-",
    },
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
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleViewClick(row)}
          >
            <Eye className="w-3.5 h-3.5" />
            Detail
          </Button>
          {isAdmin && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleEditClick(row)}
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Siswa" breadcrumb={["Home", "Akademik", "Siswa"]} />

      <div className="bg-dash-card rounded shadow-sm">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-dash-border">
          <TextInput
            placeholder="Cari nama, NIS, atau barcode..."
            value={searchInput}
            onChange={handleSearchChange}
            className="w-full max-w-xs"
          />

          <SelectInput
            value={classId}
            onChange={handleClassChange}
            className="w-full max-w-50"
          >
            <option value="">Semua Kelas</option>
            {(classesData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.display_name}
              </option>
            ))}
          </SelectInput>

          <SelectInput
            value={isActive}
            onChange={handleActiveChange}
            className="w-full max-w-37.5"
          >
            <option value="">Semua Status</option>
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </SelectInput>

          {isAdmin && (
            <Button variant="teal" onClick={handleAddClick} className="ml-auto">
              <Plus className="w-4 h-4" />
              Tambah
            </Button>
          )}

          {isAdmin && (
            <>
              <Button variant="outline" onClick={() => setImportOpen(true)}>
                <Upload className="w-4 h-4" />
                Import
              </Button>
              <Button variant="outline" onClick={() => setBulkUpdateOpen(true)}>
                <FileSpreadsheet className="w-4 h-4" />
                Bulk Update
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/students/bulk-promotion")}
              >
                <ArrowUpDown className="w-4 h-4" />
                Promosi Massal
              </Button>
            </>
          )}

          {isAdmin && (
            <>
              <Button
                loading={isDownloadingClass}
                variant="outline"
                onClick={handleDownloadClassCards}
              >
                <Download className="w-4 h-4" />
                Kartu per Kelas
              </Button>
              <Button
                loading={isDownloading}
                variant="outline"
                onClick={handleDownloadAllCards}
              >
                <FileDown className="w-4 h-4" />
                Semua Kartu
              </Button>
            </>
          )}
        </div>

        <Table
          columns={columns}
          rows={data?.data ?? []}
          isLoading={isLoading}
          error={isError ? error : null}
          onRetry={refetch}
          emptyText="Belum ada siswa."
        />

        <Pagination meta={data?.meta} onPageChange={setPage} />
      </div>

      <StudentFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        student={editingStudent}
      />

      <ImportStudentsModal
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
      />

      <BulkUpdateStudentsModal
        isOpen={bulkUpdateOpen}
        onClose={() => setBulkUpdateOpen(false)}
      />
    </div>
  );
}
