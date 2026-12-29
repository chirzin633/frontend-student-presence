import Swal from "sweetalert2";

const base = {
  confirmButtonColor: "#04a9f5",
  cancelButtonColor: "#94a3b8",
  confirmButtonText: "Ya",
  cancelButtonText: "Batal",
};

export async function confirmAction(options = {}) {
  const {
    title = "Apakah Anda yakin?",
    text = "",
    confirmText = "Ya, lanjutkan",
    cancelText = "Batal",
    icon = "warning",
    confirmButtonColor = "#f44236",
  } = options;

  const res = await Swal.fire({
    ...base,
    title,
    text,
    icon,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    confirmButtonColor,
    showCancelButton: true,
    reverseButtons: true,
    focusCancel: true,
  });

  return res.isConfirmed;
}

export async function showSuccess(title, text = "") {
  return Swal.fire({
    ...base,
    icon: "success",
    title,
    text,
    confirmButtonColor: "#04a9f5",
  });
}

export async function showError(title, text = "") {
  return Swal.fire({
    ...base,
    icon: "error",
    title,
    text,
    confirmButtonColor: "#f44236",
  });
}

export function showToast(icon, title) {
  return Swal.fire({
    toast: true,
    position: "top-end",
    icon,
    title,
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
  });
}
