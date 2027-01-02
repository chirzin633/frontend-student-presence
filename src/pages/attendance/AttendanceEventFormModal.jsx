import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { studentsApi } from "../../api/students";
import { academicYearsApi, classesApi } from "../../api/masterData";
import { attendanceEventsApi } from "../../api/attendanceEvents";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, SelectInput, TextInput } from "../../components/ui/Input";
import { EVENT_TYPE_LABEL } from "../../lib/utils";

const schema = z
  .object({
    student_id: z.string().min(1, "Siswa wajib dipilih."),
    class_id: z.string().min(1, "Kelas wajib dipilih."),
    academic_year_id: z.string().min(1, "Tahun ajaran wajib dipilih."),
    type: z.string().min(1, "Jenis event wajib dipilih."),
    event_at: z.string().min(1, "Waktu kejadian wajib diisi."),
    dismissal_reason: z.string().optional(),
    notes: z.string().max(1000, "Maksimal 1000 karakter.").optional(),
  })
  .refine(
    (data) => {
      if (data.type === "early_dismissal") {
        return (
          data.dismissal_reason === "sick" ||
          data.dismissal_reason === "permission"
        );
      }
      return true;
    },
    {
      message: "Alasan pulang wajib dipilih untuk Pulang Awal.",
      path: ["dismissal_reason"],
    },
  );

export default function AttendanceEventFormModal(props) {
  const { isOpen, onClose } = props;
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      student_id: "",
      class_id: "",
      academic_year_id: "",
      type: "early_dismissal",
      event_at: "",
      dismissal_reason: "",
      notes: "",
    },
  });

  const selectedType = watch("type");
  const selectedAcademicYearId = watch("academic_year_id");
  const isEarlyDismissal = selectedType === "early_dismissal";

  const { data: studentsData } = useQuery({
    queryKey: ["students", "all-active"],
    queryFn: ({ signal }) =>
      studentsApi.list({ per_page: 100, is_active: "true" }, signal),
    enabled: isOpen,
  });

  const { data: academicYearsData } = useQuery({
    queryKey: ["masters", "academic-years", "all"],
    queryFn: ({ signal }) => academicYearsApi.list({ per_page: 100 }, signal),
    enabled: isOpen,
  });

  const { data: classesData } = useQuery({
    queryKey: [
      "masters",
      "classes",
      { academic_year_id: selectedAcademicYearId },
    ],
    queryFn: ({ signal }) =>
      classesApi.list(
        { per_page: 100, academic_year_id: selectedAcademicYearId },
        signal,
      ),
    enabled: isOpen && Boolean(selectedAcademicYearId),
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        student_id: "",
        class_id: "",
        academic_year_id: "",
        type: "early_dismissal",
        event_at: "",
        dismissal_reason: "",
        notes: "",
      });
    }
  }, [isOpen, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) => {
      const payload = {
        student_id: Number(values.student_id),
        class_id: Number(values.class_id),
        academic_year_id: Number(values.academic_year_id),
        type: values.type,
        event_at: values.event_at,
      };

      if (values.type === "early_dismissal") {
        payload.dismissal_reason = values.dismissal_reason;
      }

      if (values.notes) {
        payload.notes = values.notes;
      }

      return attendanceEventsApi.create(payload);
    },
    onSuccess: () => {
      showToast("success", "Event berhasil dicatat");
      queryClient.invalidateQueries({ queryKey: ["attendance-events"] });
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

      showError("Gagal mencatat event", errorMessage(error));
    },
  });

  function handleFormSubmit(values) {
    saveMutation.mutate(values);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Catat Event Kehadiran"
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
            Simpan
          </Button>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="space-y-4"
        noValidate
      >
        <Field label="Siswa" isRequired error={errors.student_id?.message}>
          <SelectInput {...register("student_id")}>
            <option value="">Pilih siswa</option>
            {(studentsData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.nis} — {item.full_name}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field
          label="Tahun Ajaran"
          isRequired
          error={errors.academic_year_id?.message}
        >
          <SelectInput
            {...register("academic_year_id", {
              onChange: () => setValue("class_id", ""),
            })}
          >
            <option value="">Pilih tahun ajaran</option>
            {(academicYearsData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Kelas" isRequired error={errors.class_id?.message}>
          <SelectInput {...register("class_id")}>
            <option value="">Pilih kelas</option>
            {(classesData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.display_name}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Jenis Event" isRequired error={errors.type?.message}>
          <SelectInput {...register("type")}>
            {Object.entries(EVENT_TYPE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field
          label="Waktu Kejadian"
          isRequired
          error={errors.event_at?.message}
        >
          <TextInput type="datetime-local" {...register("event_at")} />
        </Field>

        {isEarlyDismissal && (
          <Field
            label="Alasan Pulang"
            isRequired
            error={errors.dismissal_reason?.message}
          >
            <SelectInput {...register("dismissal_reason")}>
              <option value="">Pilih alasan</option>
              <option value="sick">Sakit</option>
              <option value="permission">Izin</option>
            </SelectInput>
          </Field>
        )}

        <Field label="Catatan" error={errors.notes?.message}>
          <textarea
            rows={2}
            placeholder="Catatan tambahan (opsional)"
            {...register("notes")}
            className="w-full px-3 py-2 text-sm bg-dash-bg border border-dash-border rounded text-text-primary placeholder-text-secondary focus:outline-none focus:border-brand-blue transition"
          />
        </Field>
      </form>
    </Modal>
  );
}
