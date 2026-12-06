import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import BottomNav from "./components/BottomNav";
import Dashboard from "./pages/Dashboard";
import LevelPage from "./pages/LevelPage";
import CoursePage from "./pages/CoursePage";
import StudyPlan from "./pages/StudyPlan";
import "./styles/global.css";
import AdminLogin from "./pages/AdminLogin";

function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Header />
        <main className="page-content">
          <Routes>
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/" element={<Dashboard />} />
            <Route path="/courses/:level" element={<LevelPage />} />
            <Route path="/courses/:level/:courseId" element={<CoursePage />} />
            <Route path="/study-plan" element={<StudyPlan />} />
            <Route path="*" element={<div className="not-found"><h2>404 - Page Not Found</h2></div>} />
          </Routes>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AppProvider>
  );
}
