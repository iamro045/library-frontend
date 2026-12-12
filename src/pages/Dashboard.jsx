import { useEffect, useState } from "react";
import {
  BookOpen, Library, CheckCircle2, Users, AlertTriangle,
  Wallet, RefreshCw, Activity, AlertCircle
} from "lucide-react";
import { dashboardAPI } from "../services/api";

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const [summary, recent] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getRecentActivity(),
      ]);
      setStats(summary);
      setActivity(Array.isArray(recent) ? recent : []);
    } catch (err) {
      setError(err.message || "Unable to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadDashboard(); }, []);

  const cards = [
    { title: "Catalogue Titles", value: stats?.total_titles, icon: BookOpen, color: "blue" },
    { title: "Physical Copies", value: stats?.total_copies, icon: Library, color: "cyan" },
    { title: "Available Copies", value: stats?.available_copies, icon: CheckCircle2, color: "green" },
    { title: "Issued Copies", value: stats?.issued_copies, icon: Library, color: "orange" },
    { title: "Active Members", value: stats?.active_members, icon: Users, color: "blue" },
    { title: "Overdue Books", value: stats?.overdue_books, icon: AlertTriangle, color: "orange" },
    { title: "Pending Fine", value: stats ? "₹" + Number(stats.pending_fine_amount || 0).toFixed(2) : "—", icon: Wallet, color: "orange" },
    { title: "Unpaid Fine Records", value: stats?.pending_fine_count, icon: Wallet, color: "cyan" },
  ];

  return (
    <div className="dashboard-page">
      <section className="welcome">
        <div>
          <span className="eyebrow">LIBRARY OVERVIEW</span>
          <h2>Library Dashboard</h2>
          <p>Live snapshot of catalogue, physical inventory, circulation and outstanding fines.</p>
        </div>
        <button className="refresh-button" onClick={loadDashboard} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </button>
      </section>

      {error && <div className="message error"><AlertCircle size={17} />{error}</div>}

      <section className="dashboard-section">
        <div className="section-heading">
          <div><h2>Key Metrics</h2><p>Counts are based on registered physical copies and transactions.</p></div>
        </div>
        <div className="stats-grid">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div className="stat-card" key={card.title}>
                <div className={`stat-icon ${card.color}`}><Icon size={22} /></div>
                <span>{card.title}</span>
                <strong>{loading ? "..." : card.value ?? 0}</strong>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel dashboard-activity">
        <div className="panel-heading">
          <div><h2><Activity size={20} /> Recent Activity</h2><p>Latest book issue and return transactions.</p></div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Book</th><th>Member</th><th>Member ID</th><th>Barcode</th><th>Issued</th><th>Returned</th><th>Status</th><th>Fine</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="8">Loading activity...</td></tr> :
                activity.length === 0 ? <tr><td colSpan="8">No transaction activity yet.</td></tr> :
                activity.map((item) => (
                  <tr key={item.transaction_id}>
                    <td>{item.book_title || "—"}</td>
                    <td>{item.member_name || "—"}</td>
                    <td>{item.member_id || "—"}</td>
                    <td>{item.barcode || "—"}</td>
                    <td>{formatDate(item.issued_at)}</td>
                    <td>{formatDate(item.returned_at)}</td>
                    <td>{item.status}</td>
                    <td>₹{Number(item.fine_amount || 0).toFixed(2)} {item.fine_status === "pending" ? "(pending)" : ""}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
