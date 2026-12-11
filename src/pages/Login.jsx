
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Library, Lock, User } from "lucide-react";
import { authAPI } from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      await authAPI.login(username.trim(), password);
      setPassword("");
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleLogin} style={styles.card}>
        <div style={styles.logo}>
          <Library size={34} />
        </div>

        <h1 style={styles.title}>LibraDesk</h1>
        <p style={styles.subtitle}>Library Management System</p>

        <div style={styles.field}>
          <label>Username</label>
          <div style={styles.inputWrapper}>
            <User size={18} />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              autoComplete="username"
              required
              disabled={loading}
            />
          </div>
        </div>

        <div style={styles.field}>
          <label>Password</label>
          <div style={styles.inputWrapper}>
            <Lock size={18} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              disabled={loading}
            />
          </div>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.button,
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <p style={styles.footer}>
          Authorized library staff only
        </p>
      </form>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f3f5f9",
    padding: "20px",
  },
  card: {
    width: "100%",
    maxWidth: "390px",
    background: "#ffffff",
    padding: "38px",
    borderRadius: "14px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
  },
  logo: {
    width: "64px",
    height: "64px",
    margin: "0 auto 15px",
    borderRadius: "14px",
    background: "#e8efff",
    color: "#2457c5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    textAlign: "center",
    margin: "0",
    fontSize: "28px",
    color: "#172033",
  },
  subtitle: {
    textAlign: "center",
    color: "#778196",
    marginBottom: "30px",
  },
  field: {
    marginBottom: "20px",
  },
  inputWrapper: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    border: "1px solid #dce1ea",
    borderRadius: "8px",
    padding: "0 12px",
    marginTop: "8px",
    color: "#778196",
  },
  error: {
    color: "#c62828",
    background: "#ffebee",
    padding: "10px",
    borderRadius: "7px",
    marginBottom: "15px",
    fontSize: "14px",
  },
  button: {
    width: "100%",
    padding: "13px",
    border: "none",
    borderRadius: "8px",
    background: "#2457c5",
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },
  footer: {
    textAlign: "center",
    color: "#8992a3",
    fontSize: "12px",
    marginTop: "24px",
  },
};
