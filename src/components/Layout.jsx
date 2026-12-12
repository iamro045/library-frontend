
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";

const pageTitles = {
  "/": "Dashboard",
  "/books": "Book Inventory",
  "/scanner": "Barcode Scanner",
  "/members": "Members",
  "/transactions": "Issue / Return",
  "/reports": "Reports",
};

export default function Layout() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || "Library";

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="eyebrow">LIBRARY OPERATIONS</span>
            <h1>{title}</h1>
          </div>

          <span className="desktop-badge">
            ● Desktop Application
          </span>
        </header>

        <Outlet />
      </main>
    </div>
  );
}
