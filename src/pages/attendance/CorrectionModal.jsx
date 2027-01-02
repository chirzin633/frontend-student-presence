import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { attendanceApi } from "../../api/attendance";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import {
  ARRIVAL_STATUS_LABEL,
  ATTENDANCE_STATUS_LABEL,
  formatDateTime,
} from "../../lib/utils";
import { Field, SelectInput, TextInput } from "../../components/ui/Input";

const schema = z
  .object({
    new_attendance_status: z.string().min(1, "Status wajib dipilih."),
    new_arrival_status: z.string().optional(),
    reason: z
      .string()
      .min(3, "Alasan minimal 3 karakter.")
      .max(500, "Maksimal 500 karakter."),
    notes: z.string().max(1000, "Maksimal 1000 karakter.").optional(),
  })
  .refine(
    (data) => {
      if (data.new_attendance_status === "present") {
        return (
          data.new_arrival_status === "on_time" ||
          data.new_arrival_status === "late"
        );
      }
      return true;
    },
    {
      message: "Status kedatangan wajib dipilih untuk status Hadir.",
      path: ["new_arrival_status"],
    },
  );

export default function CorrectionModal(props) {
  const { isOpen, onClose, record } = props;
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      new_attendance_status: "",
      new_arrival_status: "",
      reason: "",
      notes: "",
    },
  });

  const selectedStatus = watch("new_attendance_status");
  const isPresent = selectedStatus === "present";

  const { data: corrections } = useQuery({
    queryKey: ["attendance-records", "corrections", record?.id],
    queryFn: ({ signal }) => attendanceApi.listCorrections(record.id, signal),
    enabled: isOpen && Boolean(record?.id),
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        new_attendance_status: record?.attendance_status ?? "",
        new_arrival_status:
          record?.arrival_status === "na" ? "" : (record?.arrival_status ?? ""),
        reason: "",
        notes: "",
      });
    }
  }, [isOpen, record, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) => {
      const payload = {
        new_attendance_status: values.new_attendance_status,
        new_arrival_status:
          values.new_attendance_status === "present"
            ? values.new_arrival_status
            : "na",
        reason: values.reason,
      };
      if (values.notes) {
        payload.notes = values.notes;
      }
      return attendanceApi.createCorrection(record.id, payload);
    },
    onSuccess: () => {
      showToast("success", "Koreksi absensi disimpan");
      queryClient.invalidateQueries({ queryKey: ["attendance-records"] });
      onClose();
    },
    onError: (error) => {
      const serverErrors = error?.response?.data?.errors;

      if (serverErrors) {
        Object.entries(serverErrors).forEach(([field, messages]) => {
          if (messages?.[0]) {
            setError(field, { message: messages[0] });
          }
        });
        return;
      }

      showError("Gagal menyimpan koreksi", errorMessage(error));
    },
  });

  function handleFormSubmit(values) {
    saveMutation.mutate(values);
  }

  if (!record) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Koreksi Absensi"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            variant="teal"
            loading={saveMutation.isPending}
            onClick={handleSubmit(handleFormSubmit)}
          >
            Simpan Koreksi
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="bg-dash-bg rounded p-3 text-sm">
          <p className="text-text-secondary text-xs mb-1">Record</p>
          <p className="text-text-primary font-medium">
            {record.student_name} · {record.nis}
          </p>
          <p className="text-xs text-text-secondary mt-1">
            {record.attendance_date} · Status saat ini:{" "}
            {ATTENDANCE_STATUS_LABEL[record.attendance_status] ??
              record.attendance_status}{" "}
            ({ARRIVAL_STATUS_LABEL[record.arrival_status] ?? "-"})
          </p>
        </div>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-4"
          noValidate
        >
          <Field
            label="Status Baru"
            isRequired
            error={errors.new_attendance_status?.message}
          >
            <SelectInput {...register("new_attendance_status")}>
              <option value="">Pilih status</option>
              {Object.entries(ATTENDANCE_STATUS_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectInput>
          </Field>

          {isPresent && (
            <Field
              label="Status Kedatangan"
              isRequired
              error={errors.new_arrival_status?.message}
            >
              <SelectInput {...register("new_arrival_status")}>
                <option value="">Pilih kedatangan</option>
                <option value="on_time">Tepat Waktu</option>
                <option value="late">Terlambat</option>
              </SelectInput>
            </Field>
          )}

          <Field label="Alasan" isRequired error={errors.reason?.message}>
            <textarea
              rows={2}
              placeholder="Alasan koreksi (3-500 karakter)"
              {...register("reason")}
              className="w-full px-3 py-2 text-sm bg-dash-bg border border-dash-border rounded text-text-primary placeholder-text-secondary focus:outline-none focus:border-brand-blue transition"
            />
          </Field>

          <Field label="Catatan" error={errors.notes?.message}>
            <TextInput
              placeholder="Catatan tambahan (opsional)"
              {...register("notes")}
            />
          </Field>
        </form>

        {/* riwayat koreksi */}
        {corrections && corrections.length > 0 && (
          <div>
            <p className="text-xs font-medium text-text-secondary mb-2">
              Riwayat Koreksi ({corrections.length})
            </p>

            <div className="max-h-40 overflow-y-auto space-y-2">
              {corrections.map((item) => (
                <div
                  key={item.id}
                  className="bg-dash-bg rounded p-2 text-xs text-text-secondary"
                >
                  <p>
                    {item.corrected_by?.name ?? "-"} ·{" "}
                    {formatDateTime(item.corrected_at)}
                  </p>
                  <p className="text-text-primary mt-1">
                    {ATTENDANCE_STATUS_LABEL[item.previous_attendance_status] ??
                      item.previous_attendance_status}{" "}
                    →{" "}
                    {ATTENDANCE_STATUS_LABEL[item.new_attendance_status] ??
                      item.new_attendance_status}
                    {item.new_arrival_status !== "na" &&
                      ` (${ARRIVAL_STATUS_LABEL[item.new_arrival_status] ?? "-"})`}
                  </p>
                  <p className="mt-1">Alasan: {item.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
