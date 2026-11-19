
import {
  BookOpen,
  LayoutDashboard,
  ScanBarcode,
  Users,
  ArrowLeftRight,
  UserCog,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import universityLogo from "../assets/university-emblem.png";

export default function Sidebar() {
  const staff = JSON.parse(
    localStorage.getItem("libraDeskStaff") || "null"
  );

  const isAdmin = staff?.role === "admin";

  const navigation = [
    { label: "Dashboard", path: "/", icon: LayoutDashboard },
    { label: "Books", path: "/books", icon: BookOpen },
    { label: "Barcode Scanner", path: "/scanner", icon: ScanBarcode },
    { label: "Members", path: "/members", icon: Users },
    { label: "Issue / Return", path: "/transactions", icon: ArrowLeftRight },

    ...(isAdmin
      ? [{ label: "Staff Management", path: "/staff", icon: UserCog }]
      : []),
  ];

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
        Library Management System
        <br />
        By : Groott Studio
      </div>
    </aside>
  );
}
