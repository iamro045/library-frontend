import {
  BookOpen,
  LayoutDashboard,
  ScanBarcode,
  Users,
  ArrowLeftRight,
  UserCog,
  FileBarChart,
  LogOut,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import universityLogo from "../assets/university-emblem.png";
import { authAPI, getStaff } from "../services/api";

export default function Sidebar() {
  const navigate = useNavigate();
  const staff = getStaff();

  const isAdmin = staff?.role === "admin";

  const navigation = [
    { label: "Dashboard", path: "/", icon: LayoutDashboard },
    { label: "Books", path: "/books", icon: BookOpen },
    { label: "Barcode Scanner", path: "/scanner", icon: ScanBarcode },
    { label: "Members", path: "/members", icon: Users },
    { label: "Issue / Return", path: "/transactions", icon: ArrowLeftRight },
    { label: "Reports", path: "/reports", icon: FileBarChart },
    ...(isAdmin
      ? [{ label: "Staff Management", path: "/staff", icon: UserCog }]
      : []),
  ];

  const handleLogout = () => {
    authAPI.logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon university-brand">
          <img src={universityLogo} alt="University emblem" />
        </div>

        <div>
          <small>Kavayitri Bahinabai Chaudhari North</small>
          <small>Maharashtra University, Jalgaon</small>
        </div>
      </div>

      <p className="nav-label">WORKSPACE</p>

      <nav className="sidebar-navigation">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div>Library Management System</div>
        <small className="sidebar-credit">By : Groott Studios</small>
      </div>

      <button
        type="button"
        className="logout-button"
        onClick={handleLogout}
      >
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </aside>
  );
}
