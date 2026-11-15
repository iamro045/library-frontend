
import { useEffect, useState } from "react";
import {
  BookOpen,
  Library,
  CheckCircle2,
  Users,
  AlertCircle,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch(`${API_URL}/dashboard/stats`);

        if (!response.ok) {
          throw new Error("Unable to load dashboard statistics.");
        }

        const data = await response.json();
        setStats(data);
      } catch (err) {
        console.error("Dashboard error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  const cards = [
    {
      title: "Total Books",
      value: stats?.total_books,
      icon: BookOpen,
      color: "blue",
    },
    {
      title: "Available Books",
      value: stats?.available_books,
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Issued Books",
      value: stats?.issued_books,
      icon: Library,
      color: "orange",
    },
    {
      title: "Registered Members",
      value: stats?.total_members,
      icon: Users,
      color: "cyan",
    },
  ];

  return (
    <div className="dashboard-page">
      <section className="welcome">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h2>Welcome to your library.</h2>
          <p>
            Monitor library resources, book circulation and member activity.
          </p>
        </div>

        <BookOpen size={65} strokeWidth={1.3} />
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <p>Current statistics from library database.</p>
          </div>
        </div>

        {error && (
          <div className="message error">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        <div className="stats-grid">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div className="stat-card" key={card.title}>
                <div className={`stat-icon ${card.color}`}>
                  <Icon size={22} />
                </div>

                <span>{card.title}</span>

                <strong>
                  {loading ? "..." : card.value ?? 0}
                </strong>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel dashboard-activity">
        <div className="panel-heading">
          <div>
            <h2>Recent Activity</h2>
            <p>Latest library transactions will appear here.</p>
          </div>
        </div>

        <div className="empty-activity">
          <Library size={32} />
          <p>No recent activity available.</p>
        </div>
      </section>
    </div>
  );
}
