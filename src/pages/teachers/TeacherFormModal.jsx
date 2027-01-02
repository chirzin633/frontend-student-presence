import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { teachersApi } from "../../api/teachers";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, TextInput } from "../../components/ui/Input";

const createSchema = z.object({
  name: z
    .string()
    .min(1, "Nama wajib diisi.")
    .max(255, "Maksimal 255 karakter."),
  email: z
    .string()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid."),
  password: z.string().min(8, "Password minimal 8 karakter."),
});

const updateSchema = z.object({
  name: z
    .string()
    .min(1, "Nama wajib diisi.")
    .max(255, "Maksimal 255 karakter."),
  email: z
    .string()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid."),
});

export default function TeacherFormModal(props) {
  const { isOpen, onClose, teacher } = props;
  const queryClient = useQueryClient();
  const isEdit = Boolean(teacher);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(isEdit ? updateSchema : createSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (teacher) {
      reset({
        name: teacher.name,
        email: teacher.email,
        password: "",
      });
    } else {
      reset({
        name: "",
        email: "",
        password: "",
      });
    }
  }, [isOpen, teacher, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) => {
      if (isEdit) {
        return teachersApi.update(teacher.id, {
          name: values.name,
          email: values.email,
        });
      }
      return teachersApi.create(values);
    },
    onSuccess: () => {
      showToast(
        "success",
        isEdit ? "Akun guru diperbarui" : "Akun guru dibuat",
      );
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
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
      title={isEdit ? "Edit Guru" : "Tambah Guru"}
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
          <TextInput placeholder="Nama guru" {...register("name")} />
        </Field>

        <Field label="Email" isRequired error={errors.email?.message}>
          <TextInput
            type="email"
            placeholder="guru@sekolah.sch.id"
            {...register("email")}
          />
        </Field>

        {!isEdit && (
          <Field
            label="Password"
            isRequired
            error={errors.password?.message}
            hint="Minimal 8 karakter."
          >
            <TextInput
              type="password"
              placeholder="Password awal"
              {...register("password")}
            />
          </Field>
        )}
      </form>
    </Modal>
  );
}
