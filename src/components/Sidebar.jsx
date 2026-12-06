import { BookOpen, ClipboardList, Bell, Trophy, Info, Phone, Heart } from "lucide-react";
import { NavLink } from "react-router-dom";

const navItems = [
  { label: "Dashboard", path: "/", Icon: BookOpen },
  { label: "Study Plan", path: "/study-plan", Icon: ClipboardList },
  { label: "Reminder", path: "/reminders", Icon: Bell },
  { label: "Score Board", path: "/score-board", Icon: Trophy },
  { label: "About", path: "/about", Icon: Info },
];

export default function Sidebar() {
  return (
    <aside className="sidebar desktop-only">
      <div className="brand-mark">
        <BookOpen size={24} />
        <h2>E-Learn</h2>
      </div>
      <nav>
        {navItems.map(({ label, path, Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) => `nav-btn ${isActive ? "active" : ""}`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="side-bottom">
        <NavLink to="/contact" className="nav-btn">
          <Phone size={16} />
          <span>Contact</span>
        </NavLink>
      </div>
    </aside>
  );
}
