
import { useEffect, useState } from "react";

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
import Reports from "./pages/Reports";

import {
  getToken,
  getStaff,
  subscribeToAuthChanges,
} from "./services/api";

import "./App.css";

function ProtectedRoute({ staff }) {
  if (!staff) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function PublicRoute({ staff }) {
  if (staff) {
    return <Navigate to="/" replace />;
  }

  return <Login />;
}

export default function App() {
  const [staff, setStaff] = useState(() => {
    return getToken() ? getStaff() : null;
  });

  useEffect(() => {
    const syncAuthentication = () => {
      const token = getToken();
      const currentStaff = token ? getStaff() : null;

      setStaff(currentStaff);
    };

    const unsubscribe = subscribeToAuthChanges(syncAuthentication);

    // Recheck authentication when the window becomes active
    window.addEventListener("focus", syncAuthentication);

    return () => {
      unsubscribe();
      window.removeEventListener("focus", syncAuthentication);
    };
  }, []);

  return (
    <HashRouter>
      <Routes>
        <Route
          path="/login"
          element={<PublicRoute staff={staff} />}
        />

        <Route element={<ProtectedRoute staff={staff} />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/books" element={<Books />} />
            <Route path="/scanner" element={<BarcodeScanner />} />
            <Route path="/members" element={<Members />} />
            <Route path="/transactions" element={<IssueReturn />} />
            <Route path="/staff" element={<Staff />} />
            <Route path="/reports" element={<Reports />} />
          </Route>
        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </HashRouter>
  );
}
 