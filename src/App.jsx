
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Books from "./pages/Books";
import BarcodeScanner from "./pages/BarcodeScanner";
import Members from "./pages/Members";
import IssueReturn from "./pages/IssueReturn";

import "./App.css";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/books" element={<Books />} />
          <Route path="/scanner" element={<BarcodeScanner />} />
          <Route path="/members" element={<Members />} />
          <Route path="/transactions" element={<IssueReturn />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
