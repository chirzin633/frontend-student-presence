import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { studentsApi } from "../../api/students";
import PageHeader from "../../components/ui/PageHeader";
import Skeleton from "../../components/ui/Skeleton";
import { blobErrorMessage, errorMessage } from "../../lib/api";
import {
  ArrowLeft,
  ArrowRightLeft,
  Download,
  Pencil,
  Power,
  PowerOff,
  QrCode,
  User,
  UserPlus,
} from "lucide-react";
import Badge from "../../components/ui/Badge";
import { formatDate } from "../../lib/utils";
import { useAuth } from "../../context/AuthContext";
import { useState } from "react";
import Button from "../../components/ui/Button";
import StudentFormModal from "./StudentFormModal";
import { confirmAction, showError, showToast } from "../../lib/alert";
import { triggerBlobDownload } from "../../lib/download";
import ReplaceBarcodeModal from "./ReplaceBarcodeModal";
import StudentContactsTab from "./StudentContactsTab";
import PlacementModal from "./PlacementModal";
import TransferModal from "./TransferModal";

export default function StudentDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [formOpen, setFormOpen] = useState(false);
  const [barcodeOpen, setBarcodeOpen] = useState(false);

  const [isDownloading, setIsDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState("info");

  const [placementOpen, setPlacementOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["students", "detail", id],
    queryFn: ({ signal }) => studentsApi.get(id, signal),
  });

  const deactivateMutation = useMutation({
    mutationFn: () => studentsApi.deactivate(id),
    onSuccess: () => {
      showToast("success", "Siswa berhasil dinonaktifkan");
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
    onError: (error) => showError("Gagal menonaktifkan", errorMessage(error)),
  });

  const reactivateMutation = useMutation({
    mutationFn: () => studentsApi.reactivate(id, { reactivate_barcode: false }),
    onSuccess: () => {
      showToast("success", "Siswa berhasil diaktifkan");
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
    onError: (error) => showError("Gagal mengaktifkan", errorMessage(error)),
  });

  async function handleDeactivateClick() {
    const isConfirmed = await confirmAction({
      title: "Nonaktifkan siswa?",
      text: "Siswa nonaktif tidak bisa melakukan absensi.",
      confirmText: "Ya, nonaktifkan",
      cancelText: "Batal",
    });
    if (!isConfirmed) return;
    deactivateMutation.mutate();
  }

  async function handleReactivateClick() {
    const isConfirmed = await confirmAction({
      title: "Aktifkan siswa?",
      text: "Siswa akan kembali berstatus aktif.",
      confirmText: "Ya, aktifkan",
      cancelText: "Batal",
      confirmButtonColor: "#04a9f5",
    });
    if (!isConfirmed) return;
    reactivateMutation.mutate();
  }

  async function handleDownloadCardClick() {
    setIsDownloading(true);

    try {
      const res = await studentsApi.downloadCard(id);
      triggerBlobDownload(res, `kartu-pelajar-${data?.nis ?? id}.pdf`);
    } catch (error) {
      const message = await blobErrorMessage(error);
      showError("Gagal mengunduh kartu", message);
    } finally {
      setIsDownloading(false);
    }
  }

  if (isLoading) {
    return (
      <div>
        <PageHeader
          title="Detail Siswa"
          breadcrumb={["Home", "Akademik", "Siswa", "Detail"]}
        />
        <div className="bg-dash-card rounded p-6 space-y-4">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <PageHeader
          title="Detail Siswa"
          breadcrumb={["Home", "Akademik", "Siswa", "Detail"]}
        />
        <div className="bg-dash-card rounded p-8 text-center">
          <p className="text-sm text-brand-danger mb-3">
            {errorMessage(error)}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 rounded bg-gradient-teal text-white text-sm font-medium"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const isActive = data.is_active;

  return (
    <div>
      <PageHeader
        title="Detail Siswa"
        breadcrumb={["Home", "Akademik", "Siswa", data.full_name]}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/students")}
          className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke daftar siswa
        </button>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              loading={isDownloading}
              variant="outline"
              onClick={handleDownloadCardClick}
            >
              <Download className="w-4 h-4" />
              Kartu Pelajar
            </Button>

            <Button variant="teal" onClick={() => setFormOpen(true)}>
              <Pencil className="w-4 h-4" />
              Edit
            </Button>

            {isActive && (
              <Button variant="outline" onClick={() => setBarcodeOpen(true)}>
                <QrCode className="w-4 h-4" />
                Ganti Barcode
              </Button>
            )}

            {data.current_class ? (
              <Button variant="outline" onClick={() => setTransferOpen(true)}>
                <ArrowRightLeft className="w-4 h-4" />
                Transfer Kelas
              </Button>
            ) : (
              <Button variant="outline" onClick={() => setPlacementOpen(true)}>
                <UserPlus className="w-4 h-4" />
                Tempatkan ke Kelas
              </Button>
            )}

            {isActive ? (
              <Button
                variant="danger"
                loading={deactivateMutation.isPending}
                onClick={handleDeactivateClick}
              >
                <PowerOff className="w-4 h-4" />
                Nonaktifkan
              </Button>
            ) : (
              <Button
                variant="teal"
                loading={reactivateMutation.isPending}
                onClick={handleReactivateClick}
              >
                <Power className="w-4 h-4" />
                Aktifkan
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* kartu identitas */}
        <div className="bg-dash-card rounded shadow-sm p-6">
          <div className="flex flex-col items-center text-center">
            {data.photo_url ? (
              <img
                src={data.photo_url}
                alt={data.full_name}
                className="w-24 h-24 rounded-full object-cover border border-dash-border mb-3"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-dash-border/40 flex items-center justify-center mb-3">
                <User className="w-10 h-10 text-text-secondary" />
              </div>
            )}

            <h2 className="text-base font-medium text-white">
              {data.full_name}
            </h2>

            <p className="text-xs text-text-secondary mt-1">{data.nis}</p>

            <div className="mt-3">
              <Badge active={data.is_active} />
            </div>
          </div>
        </div>

        {/* data siswa */}
        <div className="lg:col-span-2 bg-dash-card rounded shadow-sm p-6">
          <div className="flex items-center gap-4 border-b border-dash-border mb-4">
            <button
              type="button"
              onClick={() => setActiveTab("info")}
              className={`pb-2 text-sm font-medium border-b-2 transition ${
                activeTab === "info"
                  ? "border-brand-teal text-white"
                  : "border-transparent text-text-secondary hover:text-white"
              }`}
            >
              Data Siswa
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab("contacts")}
                className={`pb-2 text-sm font-medium border-b-2 transition ${
                  activeTab === "contacts"
                    ? "border-brand-teal text-white"
                    : "border-transparent text-text-secondary hover:text-white"
                }`}
              >
                Kontak
              </button>
            )}
          </div>
          {activeTab === "info" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <InfoRow label="NIS" value={data.nis} />
              <InfoRow label="Nama Lengkap" value={data.full_name} />
              <InfoRow
                label="Jenis Kelamin"
                value={data.gender === "L" ? "Laki-laki" : "Perempuan"}
              />
              <InfoRow
                label="Tempat Lahir"
                value={data.place_of_birth ?? "-"}
              />
              <InfoRow
                label="Tanggal Lahir"
                value={
                  data.date_of_birth ? formatDate(data.date_of_birth) : "-"
                }
              />
              <InfoRow
                label="Kelas Saat Ini"
                value={data.current_class?.name ?? "-"}
              />
              <InfoRow
                label="Barcode Aktif"
                value={data.active_barcode?.value ?? "-"}
              />
              <InfoRow label="Alamat" value={data.address ?? "-"} />
            </div>
          )}

          {activeTab === "contacts" && isAdmin && (
            <StudentContactsTab studentId={data.id} />
          )}
        </div>
      </div>

      <StudentFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        student={data}
      />

      <ReplaceBarcodeModal
        isOpen={barcodeOpen}
        onClose={() => setBarcodeOpen(false)}
        student={data}
      />

      <PlacementModal
        isOpen={placementOpen}
        onClose={() => setPlacementOpen(false)}
        student={data}
      />

      <TransferModal
        isOpen={transferOpen}
        onClose={() => setTransferOpen(false)}
        student={data}
      />
    </div>
  );
}

function InfoRow(props) {
  const { label, value } = props;
  return (
    <div>
      <p className="text-xs text-text-secondary mb-1">{label}</p>
      <p className="text-sm text-text-primary wrap-break-word">{value}</p>
    </div>
  );
}
