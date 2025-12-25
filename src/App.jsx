import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AppLayout from "./components/Layout/AppLayout";
import HomePage from "./pages/HomePage";
const ClubsPage = lazy(() => import("./pages/ClubsPage"));
import ClubPage from "./pages/ClubPage";
import NewsPage from "./pages/NewsPage";
import MemberPage from "./pages/MemberPage";

function App() {
  return (
    <Router>
      <AppLayout>
        <Suspense fallback={<div style={{padding:40}}>Загрузка...</div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/clubs" element={<ClubsPage />} />
            <Route path="/clubs/:id" element={<ClubPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/members" element={<div>Страница участников (в разработке)</div>} />
            <Route path="/members/:id" element={<MemberPage />} />
            <Route path="/events" element={<div>Страница событий (в разработке)</div>} />
          </Routes>
        </Suspense>
      </AppLayout>
    </Router>
  );
}

export default App;