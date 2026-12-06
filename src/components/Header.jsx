import { Moon, Sun, Flame, LogOut } from "lucide-react";
import { useAppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

export default function Header() {
  const { theme, toggleTheme, streak, admin, logoutAdmin } = useAppContext();
  const navigate = useNavigate();
  async function handleLogout() {
    try {
      await logoutAdmin();
      navigate("/admin-login");
    } catch (error) {
      alert("Could not log out. Please try again.");
    }
  }

  return (
    <header className="header">
      <div className="mobile-only brand-mark">
        <h2>E-Learn</h2>
      </div>
      <div className="header-actions">
        <div className="streak-badge">
          <Flame size={18} color="#f97316" />
          <span>{streak} Day Streak</span>
        </div>
        <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle Theme">
          {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
}
