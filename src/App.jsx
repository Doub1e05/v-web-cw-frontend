import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AppLayout from "./components/Layout/AppLayout";
import HomePage from "./pages/HomePage";
import { AuthProvider } from "./context/AuthContext";
const ClubsPage = lazy(() => import("./pages/ClubsPage"));
import ClubPage from "./pages/ClubPage";
import NewsPage from "./pages/NewsPage";
import MemberPage from "./pages/MemberPage";
import MembersSearchPage from "./pages/MembersSearchPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminUserDetailPage from "./pages/AdminUserDetailPage";
import AdminClubsPage from "./pages/AdminClubsPage";
import AdminClubDetailPage from "./pages/AdminClubDetailPage";

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppLayout>
          <Suspense fallback={<div style={{padding:40}}>Загрузка...</div>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/clubs" element={<ClubsPage />} />
              <Route path="/clubs/:id" element={<ClubPage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/members" element={<MembersSearchPage />} />
              <Route path="/members/:id" element={<MemberPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/users/:id" element={<AdminUserDetailPage />} />
              <Route path="/admin/clubs" element={<AdminClubsPage />} />
              <Route path="/admin/clubs/:id" element={<AdminClubDetailPage />} />
              <Route path="/events" element={<div>Страница событий (в разработке)</div>} />
            </Routes>
          </Suspense>
        </AppLayout>
      </Router>
    </AuthProvider>
  );
}

export default App;