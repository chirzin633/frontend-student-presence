import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { studentsApi } from "../../api/students";
import { academicYearsApi, classesApi } from "../../api/masterData";
import { showError, showSuccess } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import { BULK_OUTCOME_LABEL } from "../../lib/utils";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  Plus,
  Trash2,
} from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { Field, SelectInput } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";

export default function BulkPromotionPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [items, setItems] = useState([]);
  const [previewResults, setPreviewResults] = useState(null);
  const [newAcademicYearId, setNewAcademicYearId] = useState("");

  const [studentId, setStudentId] = useState("");
  const [outcome, setOutcome] = useState("promoted");
  const [destinationClassId, setDestinationClassId] = useState("");

  const { data: studentsData } = useQuery({
    queryKey: ["students", "all-active"],
    queryFn: ({ signal }) =>
      studentsApi.list({ per_page: 100, is_active: "true" }, signal),
  });

  const { data: academicYearsData } = useQuery({
    queryKey: ["masters", "academic-years", "all"],
    queryFn: ({ signal }) => academicYearsApi.list({ per_page: 100 }, signal),
  });

  const { data: classesData } = useQuery({
    queryKey: ["masters", "classes", { academic_year_id: newAcademicYearId }],
    queryFn: ({ signal }) =>
      classesApi.list(
        { per_page: 100, academic_year_id: newAcademicYearId },
        signal,
      ),
    enabled: Boolean(newAcademicYearId),
  });

  const needsDestinationClass =
    outcome === "promoted" || outcome === "retained";

  function handleAddItem() {
    if (!studentId) {
      showError("Siswa belum dipilih", "Pilih siswa terlebih dahulu.");
      return;
    }

    if (needsDestinationClass && !destinationClassId) {
      showError(
        "Kelas tujuan belum dipilih",
        "Pilih kelas tujuan untuk outcome ini.",
      );
      return;
    }

    const newItem = {
      student_id: Number(studentId),
      outcome,
    };

    if (needsDestinationClass) {
      newItem.destination_class_id = Number(destinationClassId);
    }

    setItems([...items, newItem]);
    setStudentId("");
    setDestinationClassId("");
    setPreviewResults(null);
  }

  function handleRemoveItem(index) {
    const next = items.filter((_, i) => i !== index);
    setItems(next);
    setPreviewResults(null);
  }

  function handleAcademicYearChange(e) {
    setNewAcademicYearId(e.target.value);
    setDestinationClassId("");
    setPreviewResults(null);
  }

  const previewMutation = useMutation({
    mutationFn: () => studentsApi.previewBulkPromotion(items),
    onSuccess: (data) => {
      setPreviewResults(data);
    },
    onError: (err) => {
      showError("Gagal preview", errorMessage(err));
    },
  });

  const confirmMutation = useMutation({
    mutationFn: () =>
      studentsApi.confirmBulkPromotion({
        items,
        new_academic_year_id: Number(newAcademicYearId),
      }),
    onSuccess: (res) => {
      const success = res.data?.success ?? 0;
      const skipped = res.data?.skipped ?? 0;
      const errors = res.data?.errors ?? [];

      let message = `${success} siswa diproses.`;
      if (skipped > 0) message += ` ${skipped} dilewati.`;
      if (errors.length > 0) message += ` ${errors.length} error.`;

      showSuccess("Promosi massal selesai", message);
      queryClient.invalidateQueries({ queryKey: ["students"] });
      navigate("/students");
    },
    onError: (error) => {
      showError("Gagal promosi massal", errorMessage(error));
    },
  });

  function handlePreview() {
    if (items.length === 0) {
      showError("Belum ada item", "Tambahkan minimal satu siswa.");
      return;
    }
    previewMutation.mutate();
  }

  function handleConfirm() {
    if (!newAcademicYearId) {
      showError(
        "Tahun ajaran baru belum dipilih",
        "Pilih tahun ajaran tujuan.",
      );
      return;
    }
    if (!previewResults) {
      showError(
        "Preview belum dijalankan",
        "Jalankan preview terlebih dahulu.",
      );
      return;
    }
    confirmMutation.mutate();
  }

  const previewColumns = [
    {
      key: "student_name",
      label: "Siswa",
      render: (row) => row.student_name ?? `ID ${row.student_id}`,
    },
    { key: "nis", label: "NIS", render: (row) => row.nis ?? "-" },
    {
      key: "outcome",
      label: "Outcome",
      render: (row) => BULK_OUTCOME_LABEL[row.outcome] ?? row.outcome,
    },
    {
      key: "destination_class",
      label: "Kelas Tujuan",
      render: (row) => row.destination_class ?? "-",
    },
    {
      key: "status",
      label: "Status",
      render: (row) =>
        row.status === "valid" ? (
          <span className="inline-flex items-center gap-1 text-brand-teal text-xs">
            <CheckCircle className="w-3.5 h-3.5" /> Valid
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-brand-danger text-xs">
            <AlertCircle className="w-3.5 h-3.5" /> Error
          </span>
        ),
    },
    {
      key: "message",
      label: "Pesan",
      render: (row) => row.message ?? "-",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Promosi Massal"
        breadcrumb={["Home", "Akademik", "Siswa", "Promosi Massal"]}
      />

      <div className="mb-4">
        <button
          type="button"
          onClick={() => navigate("/students")}
          className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke daftar siswa
        </button>
      </div>

      {/* form tambah data */}
      <div className="bg-dash-card rounded shadow-sm p-6 mb-6">
        <h3 className="text-sm font-medium text-gray-200 mb-4">Tambah Item</h3>

        <div className="mb-4">
          <Field
            label="Tahun Ajaran Baru"
            isRequired
            hint="Kelas tujuan harus milik tahun ajaran ini."
          >
            <SelectInput
              value={newAcademicYearId}
              onChange={handleAcademicYearChange}
            >
              <option value="">Pilih tahun ajaran</option>
              {(academicYearsData?.data ?? []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </SelectInput>
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <Field label="Siswa" isRequired>
            <SelectInput
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            >
              <option value="">Pilih siswa</option>
              {(studentsData?.data ?? []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nis} — {item.full_name}
                </option>
              ))}
            </SelectInput>
          </Field>

          <Field label="Outcome" isRequired>
            <SelectInput
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
            >
              {Object.entries(BULK_OUTCOME_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectInput>
          </Field>

          {needsDestinationClass && (
            <Field label="Kelas Tujuan" isRequired>
              <SelectInput
                value={destinationClassId}
                onChange={(e) => setDestinationClassId(e.target.value)}
              >
                <option value="">Pilih kelas</option>
                {(classesData?.data ?? []).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.display_name}
                  </option>
                ))}
              </SelectInput>
            </Field>
          )}

          <div className="flex items-end">
            <Button variant="teal" onClick={handleAddItem}>
              <Plus className="w-4 h-4" />
              Tambah
            </Button>
          </div>
        </div>
      </div>

      {/* daftar item */}
      <div className="bg-dash-card rounded shadow-sm mb-6">
        <div className="px-4 py-3 border-b border-dash-border flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-200">
            Daftar Item ({items.length})
          </h3>

          <Button
            variant="outline"
            size="sm"
            loading={previewMutation.isPending}
            onClick={handlePreview}
          >
            Jalankan Preview
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="p-8 text-center text-sm text-text-secondary">
            Belum ada item. Tambahkan siswa di atas.
          </div>
        ) : (
          <ul className="divide-y divide-dash-border">
            {items.map((item, index) => (
              <li
                key={`${item.student_id}-${index}`}
                className="px-4 py-3 flex items-center justify-between text-sm"
              >
                <div>
                  <span className="text-text-primary">
                    Siswa ID {item.student_id}
                  </span>
                  <span className="text-text-secondary">
                    {" "}
                    — {BULK_OUTCOME_LABEL[item.outcome]}
                  </span>
                  {item.destination_class_id && (
                    <span className="text-text-secondary">
                      {" "}
                      → Kelas ID {item.destination_class_id}
                    </span>
                  )}
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleRemoveItem(index)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* hasil preview */}
      {previewResults && (
        <div className="bg-dash-card rounded shadow-sm mb-6">
          <div className="px-4 py-3 border-b border-dash-border">
            <h3 className="text-sm font-medium text-gray-200">Hasil Preview</h3>
          </div>
          <Table
            columns={previewColumns}
            rows={previewResults}
            emptyText="Tidak ada hasil preview."
          />
        </div>
      )}

      {/* tombol confirm */}
      <div className="flex justify-end">
        <Button
          variant="teal"
          loading={confirmMutation.isPending}
          disabled={!previewResults}
          onClick={handleConfirm}
        >
          Confirm Promosi
        </Button>
      </div>
    </div>
  );
}
