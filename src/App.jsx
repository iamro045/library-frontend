
import {
  HashRouter,
  Navigate,
  Route,
  Routes,
  Outlet,
} from "react-router-dom";

import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Books from "./pages/Books";
import BarcodeScanner from "./pages/BarcodeScanner";
import Members from "./pages/Members";
import IssueReturn from "./pages/IssueReturn";
import Login from "./pages/Login";
import Staff from "./pages/Staff";

import "./App.css";


function getStaffSession() {
  const token = localStorage.getItem("libraDeskToken");
  const staffData = localStorage.getItem("libraDeskStaff");

  if (!token || !staffData) {
    return null;
  }

  try {
    return JSON.parse(staffData);
  } catch {
    localStorage.removeItem("libraDeskToken");
    localStorage.removeItem("libraDeskStaff");
    return null;
  }
}


function ProtectedRoute() {
  const staff = getStaffSession();

  if (!staff) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}


function PublicRoute() {
  const staff = getStaffSession();

  if (staff) {
    return <Navigate to="/" replace />;
  }

  return <Login />;
}


export default function App() {
  return (
    <HashRouter>
      <Routes>

        <Route path="/login" element={<PublicRoute />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/books" element={<Books />} />
            <Route path="/scanner" element={<BarcodeScanner />} />
            <Route path="/members" element={<Members />} />
            <Route path="/transactions" element={<IssueReturn />} />
            <Route path="/staff" element={<Staff />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </HashRouter>
  );
}
