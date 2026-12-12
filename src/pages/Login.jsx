import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Library, Lock, User, ArrowRight, ShieldCheck } from "lucide-react";
import { authAPI } from "../services/api";
import universityHeader from "../assets/university-header.jpg";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      await authAPI.login(username.trim(), password);
      setPassword("");
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-screen">
      <header className="login-university-header">
        <img src={universityHeader} alt="Kavayitri Bahinabai Chaudhari North Maharashtra University, Jalgaon" />
      </header>
      <div className="login-content">
      <section className="login-brand-panel">
        <div className="login-brand-mark"><Library size={34} /></div>
        <span className="login-kicker">LIBRARY OPERATIONS</span>
        <h1>Welcome to<br /><em>LibraDesk.</em></h1>
        <p>A focused workspace for managing your library catalogue, members and circulation.</p>
        <div className="login-feature"><ShieldCheck size={18} /> Secure access for authorized library staff</div>
      </section>
      <section className="login-form-panel">
        <form className="login-card" onSubmit={handleLogin}>
          <div className="login-mobile-mark"><Library size={25} /></div>
          <span className="login-kicker">STAFF PORTAL</span>
          <h2>Sign in</h2>
          <p className="login-description">Enter your staff credentials to continue.</p>
          <label className="login-field">
            <span>Username</span>
            <div className="login-input-wrap"><User size={18} /><input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Your username" autoComplete="username" required disabled={loading} /></div>
          </label>
          <label className="login-field">
            <span>Password</span>
            <div className="login-input-wrap"><Lock size={18} /><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" autoComplete="current-password" required disabled={loading} /></div>
          </label>
          {error && <div className="login-error" role="alert">{error}</div>}
          <button className="login-submit" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in to LibraDesk"} {!loading && <ArrowRight size={17} />}
          </button>
          <p className="login-footnote">Authorized library staff only</p>
        </form>
      </section>
      </div>
    </main>
  );
}
