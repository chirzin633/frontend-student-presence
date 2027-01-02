import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { teachersApi } from "../../api/teachers";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, TextInput } from "../../components/ui/Input";

const schema = z.object({
  password: z.string().min(8, "Password minimal 8 karakter."),
});

export default function ResetPasswordModal(props) {
  const { isOpen, onClose, teacher } = props;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      password: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({ password: "" });
    }
  }, [isOpen, reset]);

  const resetMutation = useMutation({
    mutationFn: (values) => teachersApi.resetPassword(teacher.id, values),
    onSuccess: () => {
      showToast("success", "Password guru berhasil direset");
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

      showError("Gagal reset password", errorMessage(error));
    },
  });

  function handleFormSubmit(values) {
    resetMutation.mutate(values);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reset Password"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            variant="danger"
            loading={resetMutation.isPending}
            onClick={handleSubmit(handleFormSubmit)}
          >
            Reset Password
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
          Reset password untuk{" "}
          <span className="text-text-primary font-medium">{teacher?.name}</span>
          .
        </p>

        <Field
          label="Password Baru"
          isRequired
          error={errors.password?.message}
          hint="Minimal 8 karakter."
        >
          <TextInput
            type="password"
            placeholder="Password baru"
            {...register("password")}
          />
        </Field>
      </form>
    </Modal>
  );
}
