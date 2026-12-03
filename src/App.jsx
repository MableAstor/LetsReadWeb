import { Routes, Route, useLocation, Navigate } from "react-router-dom";

import { Toaster } from "sonner";

import { Headbar } from "./components/Headbar";
import { BottomBar } from "./components/Bottombar";

import HomePage from "./pages/HomePage";
import FeedPage from "./pages/FeedPage";
import SwipePage from "./pages/SwipePage";
import LibraryPage from "./pages/LibraryPage";
import ProfilePage from "./pages/ProfilePage";
import PublicProfilePage from "./components/PublicProfilePage";
import Swipeforbooks from "./pages/Swipeforbooks";
import ResultPage from "./pages/ResultPage";

import LoginPage from "./pages/LoginPage";
import SigninPage from "./pages/SigninPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";

import LeaderboardPage from "./pages/Leaderboard";
import SettingsPage from "./pages/SettingsPage";
import ViralBooksPage from "./pages/ViralBooksPage";
import EditProfilePage from "./pages/EditProfilePage";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  const location = useLocation();

  const isAuthPage = [
    "/Login",
    "/Signin",
    "/forgotpass",
    "/reset-password",
  ].includes(location.pathname);

  // แสดงแถบนำทางทุกหน้าที่ไม่ใช่หน้า Authentication
  const showNavigation = !isAuthPage;

  return (

    <div
      className={`min-h-screen flex flex-col w-full ${isAuthPage
          ? "bg-gradient-to-tr from-[#dce7f8] via-[#f7e4e5] to-[#fdedcd]"
          : "bg-[#FCD8CD]"
        }`}
    >
      {/* Desktop และ iPad */}
      {showNavigation && (
        <div className="hidden md:block w-full">
          <Headbar />
        </div>
      )}

      {/* Mobile */}
      {showNavigation && (
        <div className="md:hidden">
          <BottomBar />
        </div>
      )}

      <main
        className={`w-full min-w-0 flex-1 ${showNavigation ? "pb-24 md:pb-0" : ""
          }`}
      >
        <div className="mx-auto w-full min-w-0 max-w-6xl">
          <Routes>
            {/* เปิดเว็บมาเข้าหน้า Home เลย */}
            <Route
              path="/"
              element={<Navigate to="/home" replace />}
            />

            {/* หน้าหลัก: เข้าดูได้โดยไม่ต้อง Login */}
            <Route path="/home" element={<HomePage />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/swipe" element={<ProtectedRoute><SwipePage /></ProtectedRoute>} />
            <Route path="/swipeforbooks" element={<ProtectedRoute><Swipeforbooks /></ProtectedRoute>} />
            <Route path="/library" element={<ProtectedRoute><LibraryPage /></ProtectedRoute>} />

            {/* โปรไฟล์ส่วนตัวของผู้ใช้งาน */}
            <Route
              path="/profile"
              element={<ProtectedRoute><ProfilePage /></ProtectedRoute>}
            />

            {/* โปรไฟล์สาธารณะของสมาชิกคนอื่น */}
            <Route
              path="/profile/:userId"
              element={<PublicProfilePage />}
            />

            <Route path="/Result" element={<ProtectedRoute><ResultPage /></ProtectedRoute>} />

            {/* หน้าหนังสือ */}
            <Route
              path="/viral-books"
              element={<ViralBooksPage />}
            />

            {/* หน้า Settings เปิดดูได้ แต่การบันทึกค่าต้อง Login */}
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/settings/reading" element={<SettingsPage />} />
            <Route path="/settings/appearance" element={<SettingsPage />} />
            <Route path="/settings/notifications" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            <Route path="/settings/account" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            <Route path="/settings/about" element={<SettingsPage />} />
            <Route path="/settings/profile" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            <Route
              path="/settings/profile/edit"
              element={<ProtectedRoute><EditProfilePage /></ProtectedRoute>}
            />

            {/* Authentication */}
            <Route path="/Login" element={<LoginPage />} />
            <Route path="/Signin" element={<SigninPage />} />
            <Route path="/forgotpass" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* URL ที่ไม่มีอยู่ */}
            <Route
              path="*"
              element={<Navigate to="/home" replace />}
            />
          </Routes>

          <Toaster
            position="top-right"
            richColors
            closeButton
            duration={3000}
            visibleToasts={3}
          />
        </div>
      </main>
    </div>

  );
}