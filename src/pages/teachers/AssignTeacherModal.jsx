import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { assignmentsApi, teachersApi } from "../../api/teachers";
import { academicYearsApi, classesApi } from "../../api/masterData";
import { showError, showToast } from "../../lib/alert";
import { errorMessage } from "../../lib/api";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import { Field, SelectInput } from "../../components/ui/Input";

export default function AssignTeacherModal(props) {
  const { isOpen, onClose } = props;
  const queryClient = useQueryClient();

  const [userId, setUserId] = useState("");
  const [academicYearId, setAcademicYearId] = useState("");
  const [classId, setClassId] = useState("");

  const { data: teachersData } = useQuery({
    queryKey: ["teachers", "all-active"],
    queryFn: ({ signal }) =>
      teachersApi.list({ per_page: 100, is_active: "true" }, signal),
    enabled: isOpen,
  });

  const { data: academicYearsData } = useQuery({
    queryKey: ["masters", "academic-years", "all"],
    queryFn: ({ signal }) => academicYearsApi.list({ per_page: 100 }, signal),
    enabled: isOpen,
  });

  const { data: classesData } = useQuery({
    queryKey: ["masters", "classes", { academic_year_id: academicYearId }],
    queryFn: ({ signal }) =>
      classesApi.list(
        { per_page: 100, academic_year_id: academicYearId },
        signal,
      ),
    enabled: isOpen && Boolean(academicYearId),
  });

  function resetForm() {
    setUserId("");
    setAcademicYearId("");
    setClassId("");
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  const assignMutation = useMutation({
    mutationFn: () =>
      assignmentsApi.assignTeacher({
        user_id: Number(userId),
        class_id: Number(classId),
        academic_year_id: Number(academicYearId),
      }),
    onSuccess: () => {
      showToast("success", "Guru berhasil ditugaskan");
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      handleClose();
    },
    onError: (error) => showError("Gagal menugaskan", errorMessage(error)),
  });

  function handleSubmit() {
    if (!userId || !academicYearId || !classId) {
      showError("Data belum lengkap", "Pilih guru, tahun ajaran, dan kelas.");
      return;
    }
    assignMutation.mutate();
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Tugaskan Guru Mengajar"
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>
            Batal
          </Button>
          <Button
            variant="teal"
            loading={assignMutation.isPending}
            onClick={handleSubmit}
          >
            Tugaskan
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Guru" isRequired>
          <SelectInput
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          >
            <option value="">Pilih guru</option>
            {(teachersData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.email})
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Tahun Ajaran" isRequired>
          <SelectInput
            value={academicYearId}
            onChange={(e) => {
              setAcademicYearId(e.target.value);
              setClassId("");
            }}
          >
            <option value="">Pilih tahun ajaran</option>
            {(academicYearsData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field
          label="Kelas"
          isRequired
          hint="Kelas harus milik tahun ajaran yang dipilih."
        >
          <SelectInput
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
          >
            <option value="">Pilih kelas</option>
            {(classesData?.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.display_name}
              </option>
            ))}
          </SelectInput>
        </Field>
      </div>
    </Modal>
  );
}
