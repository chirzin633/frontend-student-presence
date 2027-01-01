import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { studentsApi } from "../../api/students";
import { showError, showSuccess, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, SelectInput, TextInput } from "../../components/ui/Input";

const schema = z.object({
  nis: z.string().min(1, "NIS wajib diisi.").max(50, "Maksimal 50 karakter."),
  full_name: z
    .string()
    .min(1, "Nama lengkap wajib diisi.")
    .max(255, "Maksimal 255 karakter."),
  gender: z.string().min(1, "Jenis kelamin wajib dipilih."),
  place_of_birth: z.string().max(255, "Maksimal 255 karakter.").optional(),
  date_of_birth: z.string().optional(),
  address: z.string().optional(),
  barcode_value: z.string().max(100, "Maksimal 100 karakter.").optional(),
});

export default function StudentFormModal(props) {
  const { isOpen, onClose, student } = props;
  const queryClient = useQueryClient();
  const isEdit = Boolean(student);

  const [photoFile, setPhotoFile] = useState(null);
  const [photoError, setPhotoError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      nis: "",
      full_name: "",
      gender: "",
      place_of_birth: "",
      date_of_birth: "",
      address: "",
      barcode_value: "",
    },
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setPhotoFile(null);
    setPhotoError("");

    if (student) {
      reset({
        nis: student.nis,
        full_name: student.full_name,
        gender: student.gender,
        place_of_birth: student.place_of_birth ?? "",
        date_of_birth: student.date_of_birth ?? "",
        address: student.address ?? "",
        barcode_value: "",
      });
    } else {
      reset({
        nis: "",
        full_name: "",
        gender: "",
        place_of_birth: "",
        date_of_birth: "",
        address: "",
        barcode_value: "",
      });
    }
  }, [isOpen, student, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) => {
      if (isEdit) {
        const payload = {
          nis: values.nis,
          full_name: values.full_name,
          gender: values.gender,
          place_of_birth: values.place_of_birth || null,
          date_of_birth: values.date_of_birth || null,
          address: values.address || null,
        };

        return studentsApi.update(student.id, payload);
      }

      const formData = new FormData();
      formData.append("nis", values.nis);
      formData.append("full_name", values.full_name);
      formData.append("gender", values.gender);

      if (values.place_of_birth) {
        formData.append("place_of_birth", values.place_of_birth);
      }
      if (values.date_of_birth) {
        formData.append("date_of_birth", values.date_of_birth);
      }
      if (values.address) {
        formData.append("address", values.address);
      }
      if (values.barcode_value) {
        formData.append("barcode_value", values.barcode_value);
      }
      if (photoFile) {
        formData.append("photo", photoFile);
      }

      return studentsApi.create(formData);
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["students"] });

      if (isEdit) {
        showToast("success", "Data siswa diperbarui");
        onClose();
        return;
      }

      const createdStudent = res.data;
      const barcodeValue = createdStudent?.active_barcode?.value;

      if (barcodeValue) {
        showSuccess(
          "Siswa berhasil ditambahkan",
          `Barcode: ${barcodeValue}. Segera cetak kartu pelajar untuk siswa ini.`,
        );
      } else {
        showToast("success", "Siswa berhasil ditambahkan");
      }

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

  function handlePhotoChange(e) {
    const file = e.target.files?.[0] ?? null;
    setPhotoError("");

    if (!file) {
      setPhotoFile(null);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setPhotoError("Format foto harus JPG, PNG, atau WEBP.");
      setPhotoFile(null);
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setPhotoError("Ukuran foto maksimal 2 MB.");
      setPhotoFile(null);
      return;
    }

    setPhotoFile(file);
  }

  function handleFormSubmit(values) {
    saveMutation.mutate(values);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Siswa" : "Tambah Siswa"}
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="NIS" isRequired error={errors.nis?.message}>
            <TextInput placeholder="Contoh: 2026001" {...register("nis")} />
          </Field>

          <Field
            label="Jenis Kelamin"
            isRequired
            error={errors.gender?.message}
          >
            <SelectInput {...register("gender")}>
              <option value="">Pilih</option>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </SelectInput>
          </Field>
        </div>

        <Field
          label="Nama Lengkap"
          isRequired
          error={errors.full_name?.message}
        >
          <TextInput
            placeholder="Nama lengkap siswa"
            {...register("full_name")}
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Tempat Lahir" error={errors.place_of_birth?.message}>
            <TextInput
              placeholder="Contoh: Jakarta"
              {...register("place_of_birth")}
            />
          </Field>

          <Field label="Tanggal Lahir" error={errors.date_of_birth?.message}>
            <TextInput type="date" {...register("date_of_birth")} />
          </Field>
        </div>

        <Field label="Alamat" error={errors.address?.message}>
          <textarea
            rows={2}
            placeholder="Alamat siswa (opsional)"
            {...register("address")}
            className="w-full px-3 py-2 text-sm bg-dash-bg border border-dash-border rounded text-text-primary placeholder-text-secondary focus:outline-none focus:border-brand-blue transition"
          />
        </Field>

        {!isEdit && (
          <>
            <Field
              label="Barcode"
              error={errors.barcode_value?.message}
              hint="Opsional. Kosongkan agar server membuat barcode unik otomatis."
            >
              <TextInput
                placeholder="Contoh: STD-2026-0001"
                {...register("barcode_value")}
              />
            </Field>

            <Field label="Foto" error={photoError}>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="w-full text-sm text-text-secondary file:mr-3 file:px-3 file:py-1.5 file:rounded file:border-0 file:bg-dash-border file:text-text-primary file:text-xs hover:file:bg-dash-active"
              />
              <p className="text-xs text-text-secondary mt-1">
                Opsional. JPG/PNG/WEBP, maksimal 2 MB.
              </p>
            </Field>
          </>
        )}

        {isEdit && (
          <p className="text-xs text-text-secondary">
            Foto dan barcode tidak dapat diubah dari form ini. Gunakan menu
            ganti barcode untuk mengganti barcode.
          </p>
        )}
      </form>
    </Modal>
  );
}
