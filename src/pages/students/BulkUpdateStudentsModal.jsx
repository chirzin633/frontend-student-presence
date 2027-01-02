import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { studentsApi } from "../../api/students";
import { triggerBlobDownload } from "../../lib/download";
import { showError, showSuccess } from "../../lib/alert";
import { blobErrorMessage, errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { AlertCircle, CheckCircle, Download } from "lucide-react";

export default function BulkUpdateStudentsModal(props) {
  const { isOpen, onClose } = props;
  const queryClient = useQueryClient();

  const [step, setStep] = useState("upload");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  function resetAll() {
    setStep("upload");
    setFile(null);
    setPreview(null);
  }

  function handleClose() {
    resetAll();
    onClose();
  }

  async function handleDownloadTemplate() {
    try {
      const res = await studentsApi.downloadBulkUpdateTemplate();
      triggerBlobDownload(res, "template-bulk-update-siswa.xlsx");
    } catch (error) {
      showError("Gagal mengunduh template", await blobErrorMessage(error));
    }
  }

  const previewMutation = useMutation({
    mutationFn: (selectedFile) => studentsApi.previewBulkUpdate(selectedFile),
    onSuccess: (data) => {
      setPreview(data);
      setStep("preview");
    },
    onError: (error) => {
      showError("Gagal memproses file", errorMessage(error));
    },
  });

  const confirmMutation = useMutation({
    mutationFn: (validRows) => studentsApi.confirmBulkUpdate(validRows),
    onSuccess: (response) => {
      const updated = response.data?.updated ?? 0;
      showSuccess(
        "Bulk update selesai",
        `${updated} siswa berhasil diperbarui.`,
      );
      queryClient.invalidateQueries({ queryKey: ["students"] });
      handleClose();
    },
    onError: (err) => {
      showError("Gagal bulk update", errorMessage(err));
    },
  });

  function handleFileChange(e) {
    setFile(e.target.files?.[0] ?? null);
  }

  function handleUploadSubmit() {
    if (!file) {
      showError("File belum dipilih", "Pilih file Excel terlebih dahulu.");
      return;
    }
    previewMutation.mutate(file);
  }

  function handleConfirm() {
    if (!preview?.valid_rows?.length) {
      showError("Tidak ada data valid", "Tidak ada perubahan untuk disimpan.");
      return;
    }
    confirmMutation.mutate(preview.valid_rows);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Bulk Update Siswa"
      footer={
        <>
          {step === "upload" && (
            <>
              <Button variant="outline" onClick={handleClose}>
                Batal
              </Button>
              <Button
                variant="teal"
                loading={previewMutation.isPending}
                onClick={handleUploadSubmit}
              >
                Proses File
              </Button>
            </>
          )}
          {step === "preview" && (
            <>
              <Button variant="outline" onClick={() => setStep("upload")}>
                Kembali
              </Button>
              <Button
                variant="teal"
                loading={confirmMutation.isPending}
                disabled={!preview?.is_valid}
                onClick={handleConfirm}
              >
                Confirm Update ({preview?.valid_count ?? 0} siswa)
              </Button>
            </>
          )}
        </>
      }
    >
      {step === "upload" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-text-secondary">
              Unduh template, isi perubahan, lalu upload.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadTemplate}
            >
              <Download className="w-3.5 h-3.5" />
              Template
            </Button>
          </div>

          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="w-full text-sm text-text-secondary file:mr-3 file:px-3 file:py-1.5 file:rounded file:border-0 file:bg-dash-border file:text-text-primary file:text-xs hover:file:bg-dash-active"
          />
          <p className="text-xs text-text-secondary">
            Format: xlsx/xls/csv, maksimal 5 MB.
          </p>
        </div>
      )}

      {step === "preview" && preview && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-dash-bg rounded p-3">
              <p className="text-xs text-text-secondary">Total Baris</p>
              <p className="text-lg font-medium text-white">
                {preview.total_rows}
              </p>
            </div>
            <div className="bg-dash-bg rounded p-3">
              <p className="text-xs text-text-secondary">Valid</p>
              <p className="text-lg font-medium text-brand-teal">
                {preview.valid_count}
              </p>
            </div>
            <div className="bg-dash-bg rounded p-3">
              <p className="text-xs text-text-secondary">Error</p>
              <p className="text-lg font-medium text-brand-danger">
                {preview.error_count}
              </p>
            </div>
          </div>

          {preview.error_count > 0 && (
            <div className="bg-brand-danger/10 border border-brand-danger/30 rounded p-3 max-h-32 overflow-y-auto">
              <p className="text-xs font-medium text-brand-danger mb-2">
                Baris error:
              </p>
              {preview.errors.map((item, index) => (
                <div key={index} className="text-xs text-text-secondary mb-1">
                  <span className="text-brand-danger">Baris {item.row}</span>
                  {item.nis && ` · NIS ${item.nis}`} — {item.errors.join(", ")}
                </div>
              ))}
            </div>
          )}

          {preview.changes_preview?.length > 0 && (
            <div className="bg-dash-bg rounded p-3 max-h-40 overflow-y-auto">
              <p className="text-xs font-medium text-text-secondary mb-2">
                Perubahan yang akan diterapkan:
              </p>
              {preview.changes_preview.map((item, index) => (
                <div key={index} className="text-xs text-text-secondary mb-2">
                  <span className="text-text-primary font-medium">
                    {item.nis}
                  </span>
                  {Object.entries(item.changes).map(([field, change]) => (
                    <div key={field} className="ml-3">
                      {field}: {String(change.old ?? "-")} →{" "}
                      {String(change.new ?? "-")}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {preview.is_valid ? (
            <div className="flex items-center gap-2 text-sm text-brand-teal">
              <CheckCircle className="w-4 h-4" />
              Semua baris valid. Siap disimpan.
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-brand-warning">
              <AlertCircle className="w-4 h-4" />
              Ada {preview.error_count} baris error. Perbaiki file lalu upload
              ulang.
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
