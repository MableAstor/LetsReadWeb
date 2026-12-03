import { useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { notifyWarning, notifyError } from "../utils/notification";

export default function useRequireAuth() {
  const navigate = useNavigate();
  const location = useLocation();

  const { session, loading, userId, profileLoading } = useAuth();

  const requireLogin = useCallback(() => {
    // รอตรวจสอบสถานะ
    if (loading) {
      return false;
    }

    // ยังไม่ได้เข้าสู่ระบบ
    if (!session) {
      navigate("/Login", {
        state: { from: location.pathname },
      });

      return false;
    }

    // กำลังโหลดข้อมูลผู้ใช้
    if (profileLoading) {
      notifyWarning("กำลังโหลดข้อมูลผู้ใช้ กรุณารอสักครู่");
      return false;
    }

    // ไม่พบ UserID
    if (!userId) {
      notifyError("ไม่สามารถโหลดข้อมูลผู้ใช้ได้");
      return false;
    }

    return true;
  }, [
    session,
    loading,
    userId,
    profileLoading,
    navigate,
    location.pathname,
  ]);

  return requireLogin;
}