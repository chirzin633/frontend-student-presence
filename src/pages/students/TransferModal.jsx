import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { academicYearsApi, classesApi } from "../../api/masterData";
import { studentsApi } from "../../api/students";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, SelectInput, TextInput } from "../../components/ui/Input";

const schema = z.object({
  academic_year_id: z.string().min(1, "Tahun ajaran wajib dipilih."),
  new_class_id: z.string().min(1, "Kelas tujuan wajib dipilih."),
  effective_date: z.string().min(1, "Tanggal efektif wajib diisi."),
  reason: z.string().max(255, "Maksimal 255 karakter.").optional(),
});
export default function TransferModal(props) {
  const { isOpen, onClose, student } = props;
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
      academic_year_id: "",
      new_class_id: "",
      effective_date: "",
      reason: "",
    },
  });

  const selectedAcademicYearId = watch("academic_year_id");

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
        academic_year_id: "",
        new_class_id: "",
        effective_date: "",
        reason: "",
      });
    }
  }, [isOpen, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) => {
      const payload = {
        new_class_id: Number(values.new_class_id),
        academic_year_id: Number(values.academic_year_id),
        effective_date: values.effective_date,
      };
      if (values.reason) {
        payload.reason = values.reason;
      }
      return studentsApi.transfer(student.id, payload);
    },
    onSuccess: () => {
      showToast("success", "Transfer kelas berhasil");
      queryClient.invalidateQueries({ queryKey: ["students"] });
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

      showError("Gagal transfer kelas", errorMessage(error));
    },
  });

  function handleFormSubmit(values) {
    saveMutation.mutate(values);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Transfer Kelas"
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
            Transfer
          </Button>
        </>
      }
    >
      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="space-y-4"
        noValidate
      >
        <p className="text-sm text-text-secondary">
          Kelas saat ini:{" "}
          <span className="text-text-primary font-medium">
            {student?.current_class?.name ?? "-"}
          </span>
        </p>

        <Field
          label="Tahun Ajaran"
          isRequired
          error={errors.academic_year_id?.message}
        >
          <SelectInput {...register("academic_year_id")}>
            <option value="">Pilih tahun ajaran</option>
            {(academicYearsData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field
          label="Kelas Tujuan"
          isRequired
          error={errors.new_class_id?.message}
        >
          <SelectInput {...register("new_class_id")}>
            <option value="">Pilih kelas tujuan</option>
            {(classesData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.display_name}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field
          label="Tanggal Efektif"
          isRequired
          error={errors.effective_date?.message}
          hint="Tidak boleh sebelum tanggal mulai penempatan lama."
        >
          <TextInput type="date" {...register("effective_date")} />
        </Field>

        <Field label="Alasan" error={errors.reason?.message}>
          <TextInput
            placeholder="Contoh: Pindah rombel"
            {...register("reason")}
          />
        </Field>
      </form>
    </Modal>
  );
}
