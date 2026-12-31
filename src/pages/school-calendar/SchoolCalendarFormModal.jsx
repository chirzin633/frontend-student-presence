import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { schoolCalendarApi } from "../../api/masterData";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, SelectInput, TextInput } from "../../components/ui/Input";
import { CALENDAR_CATEGORY_LABEL } from "../../lib/utils";

const schema = z
  .object({
    start_date: z.string().min(1, "Tanggal mulai wajib diisi."),
    end_date: z.string().min(1, "Tanggal selesai wajib diisi."),
    category: z.string().min(1, "Kategori wajib dipilih."),
    title: z
      .string()
      .min(1, "Judul wajib diisi.")
      .max(255, "Maksimal 255 karakter."),
    description: z.string().max(1000, "Maksimal 1000 karakter.").optional(),
    notes: z.string().max(500, "Maksimal 500 karakter.").optional(),
  })
  .refine((data) => data.end_date >= data.start_date, {
    message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
    path: ["end_date"],
  });

export default function SchoolCalendarFormModal(props) {
  const { isOpen, onClose, entry } = props;
  const queryClient = useQueryClient();
  const isEdit = Boolean(entry);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      start_date: "",
      end_date: "",
      category: "",
      title: "",
      description: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (entry) {
      reset({
        start_date: entry.start_date,
        end_date: entry.end_date,
        category: entry.category,
        title: entry.title,
        description: entry.description ?? "",
        notes: entry.notes ?? "",
      });
    } else {
      reset({
        start_date: "",
        end_date: "",
        category: "",
        title: "",
        description: "",
        notes: "",
      });
    }
  }, [isOpen, entry, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) => {
      const payload = {
        start_date: values.start_date,
        end_date: values.end_date,
        category: values.category,
        title: values.title,
        description: values.description || null,
        notes: values.notes || null,
      };

      if (isEdit) {
        return schoolCalendarApi.update(entry.id, payload);
      }

      return schoolCalendarApi.create(payload);
    },
    onSuccess: () => {
      showToast(
        "success",
        isEdit ? "Entri kalender diperbarui" : "Entri kalender ditambahkan",
      );
      queryClient.invalidateQueries({
        queryKey: ["masters", "school-calendar"],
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
      title={isEdit ? "Edit Entri Kalender" : "Tambah Entri Kalender"}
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
        <Field label="Judul" isRequired error={errors.title?.message}>
          <TextInput placeholder="Contoh: Libur Natal" {...register("title")} />
        </Field>

        <Field label="Kategori" isRequired error={errors.category?.message}>
          <SelectInput {...register("category")}>
            <option value="">Pilih kategori</option>
            {Object.entries(CALENDAR_CATEGORY_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectInput>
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

        <Field
          label="Deskripsi"
          error={errors.description?.message}
          hint="Opsional. Maksimal 1000 karakter."
        >
          <textarea
            rows={3}
            placeholder="Deskripsi singkat (opsional)"
            {...register("description")}
            className="w-full px-3 py-2 text-sm bg-dash-bg border border-dash-border rounded text-text-primary placeholder-text-secondary focus:outline-none focus:border-brand-blue transition"
          />
        </Field>

        <Field
          label="Catatan Internal"
          error={errors.notes?.message}
          hint="Opsional. Tidak tampil di daftar kalender, hanya untuk riwayat."
        >
          <TextInput
            placeholder="Catatan internal (opsional)"
            {...register("notes")}
          />
        </Field>
      </form>
    </Modal>
  );
}
