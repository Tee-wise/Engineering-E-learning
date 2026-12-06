import { BookOpen, ClipboardList, Trophy } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function BottomNav() {
  return (
    <nav className="bottom-nav mobile-only">
      <NavLink to="/" className={({ isActive }) => `bottom-btn ${isActive ? "active" : ""}`}>
        <BookOpen size={20} />
        <span>Home</span>
      </NavLink>
      <NavLink to="/study-plan" className={({ isActive }) => `bottom-btn ${isActive ? "active" : ""}`}>
        <ClipboardList size={20} />
        <span>Plan</span>
      </NavLink>
      <NavLink to="/score-board" className={({ isActive }) => `bottom-btn ${isActive ? "active" : ""}`}>
        <Trophy size={20} />
        <span>Scores</span>
      </NavLink>
    </nav>
  );
}
