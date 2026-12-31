import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { academicYearsApi } from "../../api/masterData";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "./../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, TextInput } from "../../components/ui/Input";

const schema = z
  .object({
    name: z
      .string()
      .min(1, "Nama wajib diisi.")
      .max(50, "Maksimal 50 karakter."),
    start_date: z.string().min(1, "Tanggal mulai wajib diisi."),
    end_date: z.string().min(1, "Tanggal selesai wajib diisi."),
    is_active: z.boolean().optional(),
  })
  .refine((data) => data.end_date > data.start_date, {
    message: "Tanggal selesai harus setelah tanggal mulai.",
    path: ["end_date"],
  });

export default function AcademicYearFormModal(props) {
  const { isOpen, onClose, academicYear } = props;
  const queryClient = useQueryClient();
  const isEdit = Boolean(academicYear);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      start_date: "",
      end_date: "",
      is_active: false,
    },
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (academicYear) {
      reset({
        name: academicYear.name,
        start_date: academicYear.start_date,
        end_date: academicYear.end_date,
        is_active: academicYear.is_active,
      });
    } else {
      reset({
        name: "",
        start_date: "",
        end_date: "",
        is_active: false,
      });
    }
  }, [isOpen, academicYear, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) => {
      if (isEdit) {
        return academicYearsApi.update(academicYear.id, values);
      }
      return academicYearsApi.create(values);
    },
    onSuccess: () => {
      showToast(
        "success",
        isEdit ? "Tahun ajaran diperbarui" : "Tahun ajaran ditambahkan",
      );
      queryClient.invalidateQueries({
        queryKey: ["masters", "academic-years"],
      });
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

      showError("Gagal menyimpan", errorMessage(error));
    },
  });

  function handleFormSubmit(values) {
    saveMutation.mutate(values);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Tahun Ajaran" : "Tambah Tahun Ajaran"}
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
        <Field label="Nama" isRequired error={errors.name?.message}>
          <TextInput placeholder="Contoh: 2026/2027" {...register("name")} />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Tanggal Mulai"
            isRequired
            error={errors.start_date?.message}
          >
            <TextInput type="date" {...register("start_date")} />
          </Field>

          <Field
            label="Tanggal Selesai"
            isRequired
            error={errors.end_date?.message}
          >
            <TextInput type="date" {...register("end_date")} />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm text-text-primary">
          <input
            type="checkbox"
            {...register("is_active")}
            className="w-4 h-4 rounded border-dash-border bg-dash-bg"
          />
          Jadikan tahun ajaran aktif
        </label>
      </form>
    </Modal>
  );
}
