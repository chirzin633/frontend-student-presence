import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { gradeLevelsApi } from "../../api/masterData";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import { Field, TextInput } from "../../components/ui/Input";

const schema = z.object({
  name: z.string().min(1, "Nama wajib diisi.").max(50, "Maksimal 50 karakter."),
  sort_order: z
    .string()
    .optional()
    .refine(
      (value) => {
        if (!value || value === "") return true;
        const num = Number(value);
        return Number.isInteger(num) && num >= 0 && num <= 255;
      },
      { message: "Urutan harus bilangan bulat 0-255." },
    ),
  is_active: z.boolean().optional(),
});

export default function GradeLevelFormModal(props) {
  const { isOpen, onClose, gradeLevel } = props;
  const queryClient = useQueryClient();
  const isEdit = Boolean(gradeLevel);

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
      sort_order: "",
      is_active: false,
    },
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (gradeLevel) {
      reset({
        name: gradeLevel.name,
        sort_order:
          gradeLevel.sort_order != null ? String(gradeLevel.sort_order) : "",
        is_active: gradeLevel.is_active,
      });
    } else {
      reset({
        name: "",
        sort_order: "",
        is_active: false,
      });
    }
  }, [isOpen, gradeLevel, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) => {
      const payload = {
        name: values.name,
      };

      if (values.sort_order !== "" && values.sort_order != null) {
        payload.sort_order = Number(values.sort_order);
      }

      if (isEdit) {
        payload.is_active = values.is_active;
        return gradeLevelsApi.update(gradeLevel.id, payload);
      }

      return gradeLevelsApi.create(payload);
    },
    onSuccess: () => {
      showToast(
        "success",
        isEdit ? "Tingkatan diperbarui" : "Tingkatan ditambahkan",
      );
      queryClient.invalidateQueries({ queryKey: ["masters", "grade-levels"] });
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
      title={isEdit ? "Edit Tingkatan" : "Tambah Tingkatan"}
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
          <TextInput placeholder="Contoh: X, XI, XII" {...register("name")} />
        </Field>

        <Field
          label="Urutan"
          error={errors.sort_order?.message}
          hint="Opsional. Bilangan bulat 0-255, dipakai untuk urutan tampil."
        >
          <TextInput
            type="number"
            min={0}
            max={255}
            placeholder="Contoh: 1"
            {...register("sort_order")}
          />
        </Field>

        {isEdit && (
          <label className="flex items-center gap-2 text-sm text-text-primary">
            <input
              type="checkbox"
              {...register("is_active")}
              className="w-4 h-4 rounded border-dash-border bg-dash-bg"
            />
            Aktif
          </label>
        )}
      </form>
    </Modal>
  );
}
