import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { studentsApi } from "../../api/students";
import { useEffect } from "react";
import { attendanceApi } from "../../api/attendance";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, SelectInput, TextInput } from "../../components/ui/Input";

const schema = z.object({
  student_id: z.string().min(1, "Siswa wajib dipilih."),
  attendance_date: z.string().min(1, "Tanggal wajib diisi."),
  attendance_status: z.enum(["sick", "permission"], {
    error: "Pilih status Sakit atau Izin.",
  }),
  reason: z
    .string()
    .min(3, "Alasan minimal 3 karakter.")
    .max(500, "Maksimal 500 karakter."),
});

export default function ManualAttendanceModal(props) {
  const { isOpen, onClose } = props;
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      student_id: "",
      attendance_date: "",
      attendance_status: "sick",
      reason: "",
    },
  });

  const { data: studentsData } = useQuery({
    queryKey: ["students", "all-active"],
    queryFn: ({ signal }) =>
      studentsApi.list({ per_page: 100, is_active: "true" }, signal),
    enabled: isOpen,
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        student_id: "",
        attendance_date: "",
        attendance_status: "sick",
        reason: "",
      });
    }
  }, [isOpen, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) =>
      attendanceApi.createManual({
        student_id: Number(values.student_id),
        attendance_date: values.attendance_date,
        attendance_status: values.attendance_status,
        reason: values.reason,
      }),
    onSuccess: () => {
      showToast("success", "Absensi manual berhasil dicatat");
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

      showError("Gagal mencatat absensi", errorMessage(error));
    },
  });

  function handleFormSubmit(values) {
    saveMutation.mutate(values);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Input Sakit/Izin"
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
          label="Tanggal"
          isRequired
          error={errors.attendance_date?.message}
        >
          <TextInput type="date" {...register("attendance_date")} />
        </Field>

        <Field
          label="Status"
          isRequired
          error={errors.attendance_status?.message}
          hint="Hanya Sakit atau Izin. Kehadiran dicatat lewat scan atau koreksi."
        >
          <SelectInput {...register("attendance_status")}>
            <option value="sick">Sakit</option>
            <option value="permission">Izin</option>
          </SelectInput>
        </Field>

        <Field label="Alasan" isRequired error={errors.reason?.message}>
          <textarea
            rows={3}
            placeholder="Alasan sakit/izin (3-500 karakter)"
            {...register("reason")}
            className="w-full px-3 py-2 text-sm bg-dash-bg border border-dash-border rounded text-text-primary placeholder-text-secondary focus:outline-none focus:border-brand-blue transition"
          />
        </Field>
      </form>
    </Modal>
  );
}
