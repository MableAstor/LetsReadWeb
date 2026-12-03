import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  LockKeyhole,
  Mail,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Info,
  LogIn,
  UserRound,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import SettingsLayout from "../components/SettingsLayout";
import UserAvatar from "../components/UserAvatar";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Separator } from "../components/ui/separator";
import { Alert, AlertDescription } from "../components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";

import firstLogin from "../assets/pink-cloud-circle-frame-2026.png";
import reviewFive from "../assets/red-fire-abstract-frame.png";
import toponeNOV from "../assets/blue-and-orange-fish-frame.png";
import toptwoNOV from "../assets/cute-bunnies-hug-frame.png";
import topthreeNOV from "../assets/running-dogs-and-paws-frame.png";
import toponeDEC from "../assets/red-cat-yarn-frame.png.png";
import toptwoDEC from "../assets/green-leaves-and-blue-clouds-frame.png";
import topthreeDEC from "../assets/golden-thorn-vines-frame.png";

const FRAME_IMAGES = {
  1: firstLogin,
  2: reviewFive,
  3: toponeNOV,
  4: toptwoNOV,
  5: topthreeNOV,
  6: toponeDEC,
  7: toptwoDEC,
  8: topthreeDEC,
};

const pageInfo = {
  "/settings": ["ตั้งค่า", "โปรไฟล์ บัญชี และข้อมูลเวอร์ชัน"],
  "/settings/profile": ["โปรไฟล์ผู้ใช้", "ไปยังหน้าโปรไฟล์ของฉัน"],
  "/settings/account": [
    "บัญชีและความปลอดภัย",
    "จัดการอีเมล รหัสผ่าน และการออกจากระบบ",
  ],
  "/settings/about": [
    "เกี่ยวกับ Let's Read",
    "ข้อมูลเกี่ยวกับแพลตฟอร์มค้นหาและแนะนำหนังสือ",
  ],
};

function SettingRow({ icon: Icon, label, description, children }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[#F0E1DA] bg-white p-3 sm:p-4">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && <Icon className="mt-0.5 size-4 shrink-0 text-[#A36D70]" />}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#463431]">{label}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { session, loading: authLoading } = useAuth();
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState(null);
  const [newEmail, setNewEmail] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [emailSaving, setEmailSaving] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const showMessage = (text, isError = false) => {
    setMessage(text);
    setMessageError(isError);
  };

  useEffect(() => {
    if (authLoading) return;
    if (!session) {
      setUser(null);
      setProfile(null);
      setUsername("");
      setPendingEmail("");
      setNewEmail("");
      setPassword("");
      setConfirmPassword("");
      setMessage("");
      setMessageError(false);
      return;
    }
    let mounted = true;
    supabase.auth.getUser().then(({ data, error }) => {
      if (!mounted) return;
      if (error) {
        showMessage(`ไม่สามารถโหลดผู้ใช้ได้: ${error.message}`, true);
        return;
      }
      setUser(data.user ?? null);
      setPendingEmail(data.user?.new_email || "");
      if (data.user?.id) {
        supabase
          .from("User")
          .select("User_Name, User_Avatar_URL, Active_Frame_RewardsID")
          .eq("auth_user_id", data.user.id)
          .maybeSingle()
          .then(({ data: profileRow, error: profileError }) => {
            if (profileError)
              console.error("[Settings] Profile:", profileError);
            if (mounted) setProfile(profileRow ?? null);
          });
      }
      setUsername(
        data.user?.user_metadata?.username ??
          data.user?.user_metadata?.full_name ??
          "",
      );
    });
    return () => {
      mounted = false;
    };
  }, [session, authLoading]);

  // Supabase Auth handles email-change confirmation; do not treat the request as completed.
  const changeEmail = async (event) => {
    event.preventDefault();
    if (!user) return showMessage("กรุณาเข้าสู่ระบบก่อน", true);
    const email = newEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return showMessage("กรุณากรอกอีเมลใหม่ให้ถูกต้อง", true);
    }
    if (email === user.email?.toLowerCase()) {
      return showMessage("อีเมลใหม่ต้องไม่ซ้ำกับอีเมลปัจจุบัน", true);
    }
    setEmailSaving(true);
    try {
      const { data, error } = await supabase.auth.updateUser({ email });
      if (error) throw error;
      setUser(data?.user || user);
      setPendingEmail(data?.user?.new_email || email);
      setNewEmail("");
      showMessage(
        "ส่งคำขอเปลี่ยนอีเมลแล้ว กรุณาตรวจสอบกล่องจดหมายและยืนยันตามลิงก์ (อาจต้องยืนยันทั้งอีเมลเก่าและใหม่)",
      );
    } catch (error) {
      showMessage(error.message || "ไม่สามารถส่งคำขอเปลี่ยนอีเมลได้", true);
    } finally {
      setEmailSaving(false);
    }
  };

  const resendEmailConfirmation = async () => {
    const email = pendingEmail || user?.new_email;
    if (!email) return showMessage("ยังไม่มีคำขอเปลี่ยนอีเมลที่รอยืนยัน", true);
    setEmailSaving(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "email_change",
        email,
      });
      if (error) throw error;
      showMessage(
        "ส่งอีเมลยืนยันอีกครั้งแล้ว กรุณาตรวจสอบกล่องจดหมายและโฟลเดอร์สแปม",
      );
    } catch (error) {
      showMessage(error.message || "ส่งอีเมลยืนยันอีกครั้งไม่สำเร็จ", true);
    } finally {
      setEmailSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    if (!user) return showMessage("กรุณาเข้าสู่ระบบก่อน", true);
    if (password.length < 6)
      return showMessage("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร", true);
    if (password !== confirmPassword)
      return showMessage("ยืนยันรหัสผ่านไม่ตรงกัน", true);
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPassword("");
      setConfirmPassword("");
      showMessage("เปลี่ยนรหัสผ่านสำเร็จ");
    } catch (error) {
      showMessage(error.message || "เปลี่ยนรหัสผ่านไม่สำเร็จ", true);
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    setSaving(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setConfirmLogout(false);
      setUser(null);
      navigate("/", { replace: true });
    } catch (error) {
      showMessage(error.message || "ออกจากระบบไม่สำเร็จ", true);
    } finally {
      setSaving(false);
    }
  };

  const [title, description] =
    pageInfo[pathname] ?? pageInfo["/settings/about"];

  if (authLoading) {
    return (
      <SettingsLayout title={title} description={description}>
        <div className="py-10 text-center text-sm text-[#A36D70]">
          กำลังโหลดข้อมูล...
        </div>
      </SettingsLayout>
    );
  }

  if (!session && (pathname === "/settings" || pathname === "/settings/")) {
    return (
      <SettingsLayout title="ตั้งค่า" description="บัญชีและข้อมูลแอปพลิเคชัน">
        <div className="space-y-6">
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-[#F0E1DA] bg-[#FFF8F5] p-6 text-center shadow-sm">
            <div className="flex size-20 items-center justify-center rounded-full bg-[#F3D5C9] text-[#A36D70]">
              <UserRound className="size-9" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#352923]">Welcome, Reader!</h2>
              <p className="mt-2 text-sm text-[#98777A]">
                เข้าสู่ระบบเพื่อค้นหาหนังสือที่เหมาะกับคุณ บันทึกหนังสือ และแบ่งปันรีวิว
              </p>
            </div>
            <Button onClick={() => navigate("/Login", { state: { from: "/settings" } })}
              className="h-11 w-full gap-2 rounded-xl bg-[#A36D70] text-white hover:bg-[#8F5C60]">
              <LogIn className="size-4" /> เข้าสู่ระบบ
            </Button>
            <Button variant="outline" onClick={() => navigate("/Signin", { state: { from: "/settings" } })}
              className="h-11 w-full rounded-xl border-[#D9AAA5] text-[#A36D70] hover:bg-[#FBEAE4]">
              สมัครสมาชิก
            </Button>
          </div>
          <div>
            <h2 className="mb-3 text-base font-bold text-[#352923]">ข้อมูลทั่วไป</h2>
            <button type="button" onClick={() => navigate("/settings/about")}
              className="flex w-full items-center gap-3 rounded-2xl border border-[#F0E1DA] bg-white p-4 text-left transition hover:bg-[#FFF8F5]">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#FBEAE4] text-[#A36D70]">
                <Info className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[#352923]">เกี่ยวกับ Let's Read</span>
                <span className="mt-1 block text-xs text-gray-500">ข้อมูลแอปพลิเคชัน</span>
              </span>
              <ChevronRight className="size-4 text-gray-400" />
            </button>
          </div>
        </div>
      </SettingsLayout>
    );
  }

  return (
    <SettingsLayout title={title} description={description}>
      {message && (
        <Alert
          role="status"
          className={`mb-5 ${messageError ? "border-red-200 bg-red-50 text-red-700" : "border-[#F0E1DA] bg-[#FFF8F5] text-[#925943]"}`}
        >
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}
      {(pathname === "/settings" || pathname === "/settings/") && (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="group flex w-full items-center gap-4 rounded-3xl border border-[#F0E1DA] bg-[#FFF8F5] p-5 text-left shadow-sm transition hover:border-[#D9AAA5] hover:shadow-md sm:p-6"
          >
            <div className="flex h-16 w-16 shrink-0 items-center justify-center sm:h-20 sm:w-20">
              <UserAvatar
                avatarUrl={profile?.User_Avatar_URL || null}
                userName={profile?.User_Name || username || "นักอ่าน"}
                frameImage={FRAME_IMAGES[Number(profile?.Active_Frame_RewardsID)] || null}
                size={64}
                frameScale={1.3}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#A36D70]">
                โปรไฟล์ของฉัน
              </p>
              <h2 className="mt-1 truncate text-lg font-bold text-[#352923] sm:text-xl">
                {profile?.User_Name || username || "นักอ่าน"}
              </h2>
              <p className="mt-1 truncate text-xs text-gray-500 sm:text-sm">
                {user?.email || "เข้าสู่ระบบเพื่อดูโปรไฟล์"}
              </p>
              <p className="mt-2 text-xs font-medium text-[#A36D70]">
                แตะเพื่อจัดการรูปโปรไฟล์ กรอบรูป และรางวัล
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#A36D70] transition group-hover:translate-x-1" />
          </button>
          <div>
            <h2 className="mb-3 text-base font-bold text-[#352923]">
              การตั้งค่าของฉัน
            </h2>
            <div className="overflow-hidden rounded-2xl border border-[#F0E1DA] bg-white">
              {[
                {
                  path: "/settings/account",
                  title: "บัญชีและความปลอดภัย",
                  description: "รหัสผ่านและออกจากระบบ",
                  Icon: ShieldCheck,
                },
                {
                  path: "/settings/about",
                  title: "เกี่ยวกับ Let's Read",
                  description: "ข้อมูลแอปพลิเคชัน",
                  Icon: Info,
                },
              ].map(({ path, title, description, Icon }) => (
                <button
                  key={path}
                  type="button"
                  onClick={() => navigate(path)}
                  className="flex w-full items-center gap-3 border-b border-[#F5EAE5] p-4 text-left transition last:border-0 hover:bg-[#FFF8F5]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FBEAE4] text-[#A36D70]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-[#352923]">
                      {title}
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      {description}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {pathname === "/settings/profile" && (
        <div className="rounded-2xl border border-[#F0E1DA] bg-[#FFF8F5] p-5">
          <h2 className="font-semibold text-[#352923]">โปรไฟล์ผู้ใช้</h2>
          <p className="mt-2 text-sm text-gray-600">
            จัดการรูปโปรไฟล์ กรอบรูป และรางวัลได้ที่หน้าโปรไฟล์หลัก
          </p>
          <Button
            onClick={() => navigate("/profile")}
            className="mt-4 rounded-xl bg-[#A36D70] text-white hover:bg-[#8F5C60]"
          >
            ไปที่โปรไฟล์ของฉัน <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      )}

      {pathname === "/settings/account" && (
        <div className="space-y-7">
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="size-4 text-[#A36D70]" />
              <h2 className="font-semibold">ข้อมูลอีเมลและการยืนยัน</h2>
            </div>
            <div className="space-y-2">
              <Label>อีเมลปัจจุบัน</Label>
              <Input
                value={user?.email || ""}
                readOnly
                className="h-11 rounded-xl bg-[#FFF8F5]"
              />
              <p className="text-xs text-muted-foreground">
                {user?.email_confirmed_at
                  ? "อีเมลปัจจุบันยืนยันแล้ว"
                  : "อีเมลปัจจุบันยังไม่แสดงสถานะยืนยัน"}
              </p>
            </div>
            <form onSubmit={changeEmail} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="account-new-email">อีเมลใหม่</Label>
                <Input
                  id="account-new-email"
                  type="email"
                  autoComplete="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="กรอกอีเมลใหม่"
                  required
                  className="h-11 rounded-xl"
                />
              </div>
              <Button
                type="submit"
                disabled={!user || emailSaving}
                className="w-full rounded-xl bg-[#B66D57] text-white hover:bg-[#9D5945] sm:w-auto"
              >
                {emailSaving ? "กำลังดำเนินการ..." : "ส่งคำขอเปลี่ยนอีเมล"}
              </Button>
            </form>
            {(pendingEmail || user?.new_email) && (
              <div className="space-y-3 rounded-xl border border-[#F0E1DA] bg-[#FFF8F5] p-4">
                <p className="break-all text-sm text-[#463431]">
                  อีเมลใหม่ที่รอยืนยัน:{" "}
                  <strong>{pendingEmail || user?.new_email}</strong>
                </p>
                <p className="text-xs text-muted-foreground">
                  กรุณากดลิงก์ยืนยันจากอีเมลก่อนใช้อีเมลใหม่เข้าสู่ระบบ
                </p>
                <Button
                  type="button"
                  variant="outline"
                  disabled={emailSaving || !user}
                  onClick={resendEmailConfirmation}
                  className="rounded-xl border-[#B66D57] text-[#A35E49]"
                >
                  ส่งอีเมลยืนยันอีกครั้ง
                </Button>
              </div>
            )}
          </section>
          <Separator />
          <form onSubmit={changePassword} className="space-y-4">
            <div className="flex items-center gap-2">
              <LockKeyhole className="size-4 text-[#A36D70]" />
              <h2 className="font-semibold">เปลี่ยนรหัสผ่าน</h2>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">รหัสผ่านใหม่</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">ยืนยันรหัสผ่านใหม่</Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-11 rounded-xl"
              />
            </div>
            <Button
              type="submit"
              variant="outline"
              disabled={saving || !user}
              className="w-full rounded-xl border-[#B66D57] text-[#A35E49] sm:w-auto"
            >
              เปลี่ยนรหัสผ่าน
            </Button>
            <p className="text-xs text-muted-foreground">
              การเปลี่ยนรหัสผ่านใช้ Supabase Auth; บัญชี OAuth
              อาจมีวิธีจัดการต่างกัน
            </p>
          </form>
          <Separator />
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <LogOut className="size-4 text-red-600" />
              <h2 className="font-semibold">ออกจากระบบ</h2>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              คุณจะต้องเข้าสู่ระบบอีกครั้งเพื่อใช้งานหน้าที่จำเป็นต้องมีบัญชี
            </p>
            <Button
              variant="outline"
              onClick={() => setConfirmLogout(true)}
              disabled={saving}
              className="w-full rounded-xl border-red-200 text-red-600 hover:bg-red-50 sm:w-auto"
            >
              ออกจากระบบ
            </Button>
          </section>
          <AlertDialog open={confirmLogout} onOpenChange={setConfirmLogout}>
            <AlertDialogContent className="!w-[calc(100vw-2rem)] !max-w-sm rounded-2xl">
              <AlertDialogHeader>
                <AlertDialogTitle>ยืนยันการออกจากระบบ</AlertDialogTitle>
                <AlertDialogDescription>
                  คุณต้องการออกจากบัญชี Let's Read ใช่หรือไม่?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={saving}>ยกเลิก</AlertDialogCancel>
                <AlertDialogAction
                  disabled={saving}
                  onClick={(event) => {
                    event.preventDefault();
                    logout();
                  }}
                  className="bg-red-600 text-white hover:bg-red-700"
                >
                  ยืนยันออกจากระบบ
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}

      {pathname === "/settings/about" && (
        <section className="space-y-4">
          <div className="flex items-center gap-4 rounded-2xl bg-[#FFF8F5] p-4 sm:p-5">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#F3D5C9] font-bold text-[#865B4D]">
              LR
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#352923]">Let's Read</h2>
              <p className="text-xs text-muted-foreground">
                Discover your next favorite book
              </p>
            </div>
          </div>
          <SettingRow
            icon={BookOpen}
            label="เวอร์ชัน"
            description="เวอร์ชันโครงการ"
          >
            <Badge variant="secondary">1.0.0</Badge>
          </SettingRow>
          <div className="rounded-xl border border-[#F0E1DA] p-4">
            <h3 className="text-sm font-semibold text-[#352923]">
              เกี่ยวกับโครงการ
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Let's Read เป็นแพลตฟอร์มค้นหาและแนะนำหนังสือส่วนบุคคล พร้อม Feed
              รีวิว, Swipe, Library และ Leaderboard
            </p>
          </div>
        </section>
      )}
    </SettingsLayout>
  );
}
