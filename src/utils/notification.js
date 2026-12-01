import { toast } from "sonner";
import Swal from "sweetalert2";

// แจ้งเตือนสำเร็จ
export const notifySuccess = (message, description) => {
  toast.success(message, { description });
};

// แจ้งเตือนข้อผิดพลาด
export const notifyError = (message, description) => {
  toast.error(message, { description });
};

// แจ้งเตือนคำเตือน
export const notifyWarning = (message, description) => {
  toast.warning(message, { description });
};

// แจ้งเตือนข้อมูลทั่วไป
export const notifyInfo = (message, description) => {
  toast.info(message, { description });
};

// แจ้งเตือนระหว่างโหลด
export const notifyLoading = (message) => {
  return toast.loading(message);
};

// ปิดการแจ้งเตือน
export const dismissNotification = (id) => {
  toast.dismiss(id);
};

// Popup ยืนยันการดำเนินการ
export const confirmAction = async ({
  title = "ยืนยันการดำเนินการ",
  text = "คุณต้องการดำเนินการต่อหรือไม่?",
  confirmText = "ยืนยัน",
  cancelText = "ยกเลิก",
  confirmColor = "#DC2626",
} = {}) => {
  const result = await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    confirmButtonColor: confirmColor,
    cancelButtonColor: "#9CA3AF",
    reverseButtons: true,
    allowOutsideClick: false,
  });

  return result.isConfirmed;
};