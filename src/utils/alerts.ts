import Swal from "sweetalert2";
import type { SweetAlertOptions } from "sweetalert2";

export const showSuccess = (title: string, text?: string, options?: SweetAlertOptions) => {
  return Swal.fire({
    icon: "success",
    title,
    text,
    confirmButtonColor: "#143364",
    ...options,
  });
};

export const showConfirm = (title: string, text?: string) => {
  return Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#143364",
    cancelButtonColor: "#d33",
    confirmButtonText: "Sí, continuar",
    cancelButtonText: "Cancelar",
  });
};

export const showError = (title: string, text?: string) => {
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonColor: "#d33",
  });
};
