import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { studentsApi } from "../../api/students";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, TextInput } from "../../components/ui/Input";

const PHONE_REGEX = /^\+?[0-9\s\-()]{8,20}$/;
const schema = z.object({
  full_name: z
    .string()
    .min(1, "Nama wajib diisi.")
    .max(255, "Maksimal 255 karakter."),
  relationship: z
    .string()
    .min(1, "Hubungan wajib diisi.")
    .max(100, "Maksimal 100 karakter."),
  phone_number: z
    .string()
    .optional()
    .refine(
      (value) => {
        if (!value || value === "") return true;
        return PHONE_REGEX.test(value);
      },
      { message: "Format telepon tidak valid." },
    ),
  is_primary: z.boolean().optional(),
});

export default function ContactFormModal(props) {
  const { isOpen, onClose, studentId, contact } = props;
  const queryClient = useQueryClient();
  const isEdit = Boolean(contact);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: "",
      relationship: "",
      phone_number: "",
      is_primary: false,
    },
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (contact) {
      reset({
        full_name: contact.full_name,
        relationship: contact.relationship,
        phone_number: contact.phone_number ?? "",
        is_primary: contact.is_primary,
      });
    } else {
      reset({
        full_name: "",
        relationship: "",
        phone_number: "",
        is_primary: false,
      });
    }
  }, [isOpen, contact, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) => {
      const payload = {
        full_name: values.full_name,
        relationship: values.relationship,
        phone_number: values.phone_number || null,
        is_primary: values.is_primary,
      };

      if (isEdit) {
        return studentsApi.updateContact(studentId, contact.id, payload);
      }
      return studentsApi.createContact(studentId, payload);
    },
    onSuccess: () => {
      showToast("success", isEdit ? "Kontak diperbarui" : "Kontak ditambahkan");
      queryClient.invalidateQueries({
        queryKey: ["students", "contacts", studentId],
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

      showError("Gagal menyimpan kontak", errorMessage(error));
    },
  });

  function handleFormSubmit(values) {
    saveMutation.mutate(values);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Kontak" : "Tambah Kontak"}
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
        <Field label="Nama" isRequired error={errors.full_name?.message}>
          <TextInput placeholder="Nama kontak" {...register("full_name")} />
        </Field>

        <Field
          label="Hubungan"
          isRequired
          error={errors.relationship?.message}
          hint="Contoh: Ibu, Ayah, Wali"
        >
          <TextInput placeholder="Contoh: Ibu" {...register("relationship")} />
        </Field>

        <Field label="Nomor Telepon" error={errors.phone_number?.message}>
          <TextInput
            placeholder="Contoh: 08123456789"
            {...register("phone_number")}
          />
        </Field>

        <label className="flex items-center gap-2 text-sm text-text-primary">
          <input
            type="checkbox"
            {...register("is_primary")}
            className="w-4 h-4 rounded border-dash-border bg-dash-bg"
          />
          Jadikan kontak utama
        </label>
      </form>
    </Modal>
  );
}
