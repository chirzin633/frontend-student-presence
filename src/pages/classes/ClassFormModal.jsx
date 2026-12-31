import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  academicYearsApi,
  classesApi,
  gradeLevelsApi,
  majorsApi,
} from "../../api/masterData";
import { useEffect } from "react";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, SelectInput, TextInput } from "../../components/ui/Input";

const schema = z.object({
  academic_year_id: z.string().min(1, "Tahun ajaran wajib dipilih."),
  grade_level_id: z.string().min(1, "Tingkatan wajib dipilih."),
  major_id: z.string().optional(),
  group_number: z
    .string()
    .min(1, "Nomor rombel wajib diisi.")
    .max(20, "Maksimal 20 karakter."),
});

export default function ClassFormModal(props) {
  const { isOpen, onClose, classGroup } = props;
  const queryClient = useQueryClient();
  const isEdit = Boolean(classGroup);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      academic_year_id: "",
      grade_level_id: "",
      major_id: "",
      group_number: "",
    },
  });

  const { data: academicYearsData } = useQuery({
    queryKey: ["masters", "academic-years", "all"],
    queryFn: ({ signal }) => academicYearsApi.list({ per_page: 100 }, signal),
    enabled: isOpen,
  });

  const { data: gradeLevelsData } = useQuery({
    queryKey: ["masters", "grade-levels", "all"],
    queryFn: ({ signal }) => gradeLevelsApi.list({ per_page: 100 }, signal),
    enabled: isOpen,
  });

  const { data: majorsData } = useQuery({
    queryKey: ["masters", "majors", "all"],
    queryFn: ({ signal }) => majorsApi.list({ per_page: 100 }, signal),
    enabled: isOpen,
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (classGroup) {
      reset({
        academic_year_id: String(classGroup.academic_year?.id ?? ""),
        grade_level_id: String(classGroup.grade_level?.id ?? ""),
        major_id:
          classGroup.major?.id != null ? String(classGroup.major.id) : "",
        group_number: classGroup.group_number ?? "",
      });
    } else {
      reset({
        academic_year_id: "",
        grade_level_id: "",
        major_id: "",
        group_number: "",
      });
    }
  }, [isOpen, classGroup, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) => {
      const payload = {
        academic_year_id: Number(values.academic_year_id),
        grade_level_id: Number(values.grade_level_id),
        group_number: values.group_number,
      };

      payload.major_id = values.major_id ? Number(values.major_id) : null;

      if (isEdit) {
        return classesApi.update(classGroup.id, payload);
      }

      return classesApi.create(payload);
    },
    onSuccess: () => {
      showToast("success", isEdit ? "Kelas diperbarui" : "Kelas ditambahkan");
      queryClient.invalidateQueries({ queryKey: ["masters", "classes"] });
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
      title={isEdit ? "Edit Kelas" : "Tambah Kelas"}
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
          label="Tingkatan"
          isRequired
          error={errors.grade_level_id?.message}
        >
          <SelectInput {...register("grade_level_id")}>
            <option value="">Pilih tingkatan</option>
            {(gradeLevelsData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field
          label="Jurusan"
          error={errors.major_id?.message}
          hint="Opsional. Kosongkan jika kelas tanpa jurusan."
        >
          <SelectInput {...register("major_id")}>
            <option value="">Tanpa jurusan</option>
            {(majorsData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field
          label="Nomor Rombel"
          isRequired
          error={errors.group_number?.message}
          hint="Contoh: 1, 2, A"
        >
          <TextInput placeholder="Contoh: 1" {...register("group_number")} />
        </Field>
      </form>
    </Modal>
  );
}
