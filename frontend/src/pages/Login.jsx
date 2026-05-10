import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext.jsx";
import { Cloud, Lock, User, AlertCircle } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Fond animé */}
      <div style={styles.bgBlob1} />
      <div style={styles.bgBlob2} />
      <div style={styles.bgBlob3} />

      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logo}>
          <div style={styles.logoIcon}>
            <Cloud size={28} color="white" />
          </div>
          <span style={styles.logoText}>
            <span style={{ background: "var(--gradient)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Cloud
            </span>
            Host
          </span>
        </div>

        <h1 style={styles.title}>Bienvenue</h1>
        <p style={styles.subtitle}>Connectez-vous à votre espace d'hébergement</p>

        {/* Hint démo */}
        <div style={styles.hint}>
          <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
            Demo : <code style={{ color: "var(--orange)", fontFamily: "var(--font-mono)" }}>admin</code> / <code style={{ color: "var(--orange)", fontFamily: "var(--font-mono)" }}>admin123</code>
          </span>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Username */}
          <div style={styles.field}>
            <label style={styles.label}>Identifiant</label>
            <div style={styles.inputWrapper}>
              <User size={16} style={styles.inputIcon} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                style={styles.input}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div style={styles.field}>
            <label style={styles.label}>Mot de passe</label>
            <div style={styles.inputWrapper}>
              <Lock size={16} style={styles.inputIcon} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={styles.input}
                required
              />
            </div>
          </div>

          {/* Erreur */}
          {error && (
            <div style={styles.error}>
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? (
              <span style={styles.spinner} />
            ) : (
              "Se connecter →"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--bg-primary)",
    position: "relative",
    overflow: "hidden",
  },
  bgBlob1: {
    position: "absolute", width: "600px", height: "600px",
    borderRadius: "50%", top: "-200px", left: "-200px",
    background: "radial-gradient(circle, rgba(255,107,53,0.12) 0%, transparent 70%)",
    filter: "blur(60px)",
  },
  bgBlob2: {
    position: "absolute", width: "500px", height: "500px",
    borderRadius: "50%", bottom: "-150px", right: "-100px",
    background: "radial-gradient(circle, rgba(26,115,232,0.15) 0%, transparent 70%)",
    filter: "blur(60px)",
  },
  bgBlob3: {
    position: "absolute", width: "400px", height: "400px",
    borderRadius: "50%", top: "50%", left: "50%",
    transform: "translate(-50%,-50%)",
    background: "radial-gradient(circle, rgba(233,30,140,0.08) 0%, transparent 70%)",
    filter: "blur(80px)",
  },
  card: {
    position: "relative", zIndex: 10,
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-xl)",
    padding: "44px 40px",
    width: "100%", maxWidth: "420px",
    boxShadow: "var(--shadow-card)",
    animation: "fadeIn 0.5s ease",
  },
  logo: {
    display: "flex", alignItems: "center", gap: "10px",
    marginBottom: "28px",
  },
  logoIcon: {
    width: "44px", height: "44px", borderRadius: "12px",
    background: "var(--gradient)",
    display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: "0 4px 20px rgba(233,30,140,0.3)",
  },
  logoText: {
    fontSize: "22px", fontWeight: "700",
    color: "var(--text-primary)",
  },
  title: {
    fontSize: "26px", fontWeight: "700",
    color: "var(--text-primary)", marginBottom: "6px",
  },
  subtitle: {
    fontSize: "14px", color: "var(--text-secondary)", marginBottom: "20px",
  },
  hint: {
    background: "rgba(255,107,53,0.08)",
    border: "1px solid rgba(255,107,53,0.2)",
    borderRadius: "var(--radius-sm)",
    padding: "10px 14px",
    marginBottom: "24px",
  },
  form: { display: "flex", flexDirection: "column", gap: "18px" },
  field: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "13px", fontWeight: "500", color: "var(--text-secondary)" },
  inputWrapper: { position: "relative" },
  inputIcon: {
    position: "absolute", left: "14px", top: "50%",
    transform: "translateY(-50%)", color: "var(--text-muted)",
    pointerEvents: "none",
  },
  input: {
    width: "100%",
    background: "var(--bg-secondary)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)",
    padding: "12px 14px 12px 40px",
    fontSize: "14px", color: "var(--text-primary)",
    outline: "none", transition: "border-color 0.2s",
    fontFamily: "var(--font-sans)",
  },
  error: {
    display: "flex", alignItems: "center", gap: "8px",
    color: "var(--error)", fontSize: "13px",
    background: "rgba(239,68,68,0.1)",
    border: "1px solid rgba(239,68,68,0.2)",
    borderRadius: "var(--radius-sm)", padding: "10px 14px",
  },
  btn: {
    background: "var(--gradient)",
    border: "none", borderRadius: "var(--radius-md)",
    padding: "14px",
    fontSize: "15px", fontWeight: "600",
    color: "white", cursor: "pointer",
    transition: "opacity 0.2s, transform 0.2s",
    fontFamily: "var(--font-sans)",
    marginTop: "4px",
  },
  spinner: {
    display: "inline-block",
    width: "18px", height: "18px",
    border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "white",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
};
