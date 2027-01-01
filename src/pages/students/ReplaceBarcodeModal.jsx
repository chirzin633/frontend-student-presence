import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { studentsApi } from "../../api/students";
import { showError, showSuccess } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, TextInput } from "../../components/ui/Input";

const schema = z.object({
  reason: z
    .string()
    .min(3, "Alasan minimal 3 karakter.")
    .max(255, "Maksimal 255 karakter."),
});

export default function ReplaceBarcodeModal(props) {
  const { isOpen, onClose, student } = props;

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
      reason: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({ reason: "" });
    }
  }, [isOpen, reset]);

  const replaceMutation = useMutation({
    mutationFn: (values) => studentsApi.replaceBarcode(student.id, values),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["students"] });

      const newBarcode = res.data?.barcode_value;

      showSuccess(
        "Barcode berhasil diganti",
        `Barcode baru: ${newBarcode}. Cetak ulang kartu pelajar siswa ini.`,
      );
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
      showError("Gagal mengganti barcode", errorMessage(error));
    },
  });

  function handleFormSubmit(values) {
    replaceMutation.mutate(values);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ganti Barcode"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            variant="danger"
            loading={replaceMutation.isPending}
            onClick={handleSubmit(handleFormSubmit)}
          >
            Ganti Barcode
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
          Barcode lama untuk{" "}
          <span className="text-text-primary font-medium">
            {student?.full_name}
          </span>{" "}
          akan dinonaktifkan dan diganti dengan barcode baru.
        </p>

        <Field label="Alasan" isRequired error={errors.reason?.message}>
          <TextInput
            placeholder="Contoh: Kartu hilang"
            {...register("reason")}
          />
        </Field>
      </form>
    </Modal>
  );
}
