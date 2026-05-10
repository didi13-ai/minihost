import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Cloud, Server, Globe, Cpu, HardDrive, MemoryStick,
  Activity, Play, Trash2, Plus, LogOut, RefreshCw,
  CheckCircle, XCircle, Clock, Zap, Database, Wifi
} from "lucide-react";
import { useAuth } from "../components/AuthContext.jsx";

/* ── Composant : Barre de progression ── */
const ProgressBar = ({ value, color }) => (
  <div style={{ background: "rgba(255,255,255,0.07)", borderRadius: "4px", height: "6px", overflow: "hidden" }}>
    <div style={{
      width: `${Math.min(value, 100)}%`, height: "100%",
      borderRadius: "4px",
      background: color || "var(--gradient)",
      transition: "width 0.6s ease",
    }} />
  </div>
);

/* ── Composant : Badge statut ── */
const StatusBadge = ({ status }) => {
  const cfg = {
    running:   { color: "var(--success)", bg: "rgba(34,197,94,0.12)",  label: "En ligne" },
    stopped:   { color: "var(--error)",   bg: "rgba(239,68,68,0.12)",  label: "Arrêté" },
    deploying: { color: "var(--warning)", bg: "rgba(245,158,11,0.12)", label: "Déploiement" },
  };
  const c = cfg[status] || cfg.stopped;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "5px",
      padding: "3px 10px", borderRadius: "20px",
      background: c.bg, color: c.color,
      fontSize: "11px", fontWeight: "600",
    }}>
      <span style={{
        width: "6px", height: "6px", borderRadius: "50%",
        background: c.color,
        animation: status === "running" ? "pulse-glow 2s infinite" : "none",
      }} />
      {c.label}
    </span>
  );
};

/* ── Composant : Carte statistique ── */
const StatCard = ({ icon: Icon, label, value, sub, color, percent }) => (
  <div style={cardStyle}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
      <div style={{
        width: "40px", height: "40px", borderRadius: "10px",
        background: `${color}20`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon size={20} color={color} />
      </div>
      <span style={{ fontSize: "22px", fontWeight: "700", color: "var(--text-primary)" }}>
        {value}
      </span>
    </div>
    <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "4px" }}>{label}</div>
    {sub && <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{sub}</div>}
    {percent !== undefined && (
      <div style={{ marginTop: "10px" }}>
        <ProgressBar value={percent} color={color} />
      </div>
    )}
  </div>
);

const cardStyle = {
  background: "var(--bg-card)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-lg)",
  padding: "20px",
  transition: "border-color 0.2s, transform 0.2s",
};

/* ── PAGE PRINCIPALE ── */
export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats]     = useState(null);
  const [sites, setSites]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [deploying, setDeploying] = useState({});
  const [showNewSite, setShowNewSite] = useState(false);
  const [newSite, setNewSite] = useState({ name: "", domain: "", technology: "static" });
  const [activeTab, setActiveTab] = useState("dashboard");

  // Chargement des données
  const fetchData = useCallback(async () => {
    try {
      const [statsRes, sitesRes] = await Promise.all([
        axios.get("/api/server/stats"),
        axios.get("/api/sites"),
      ]);
      setStats(statsRes.data);
      setSites(sitesRes.data.sites || []);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [logout, navigate]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Refresh toutes les 10s
    return () => clearInterval(interval);
  }, [fetchData]);

  // Déployer un site
  const handleDeploy = async (siteId, siteName) => {
    setDeploying((d) => ({ ...d, [siteId]: true }));
    try {
      await axios.post(`/api/sites/${siteId}/deploy`);
      await new Promise((r) => setTimeout(r, 2500));
      await fetchData();
    } finally {
      setDeploying((d) => ({ ...d, [siteId]: false }));
    }
  };

  // Supprimer un site
  const handleDelete = async (siteId) => {
    if (!confirm("Supprimer ce site ?")) return;
    await axios.delete(`/api/sites/${siteId}`);
    await fetchData();
  };

  // Créer un site
  const handleCreateSite = async () => {
    if (!newSite.name || !newSite.domain) return;
    await axios.post("/api/sites", newSite);
    setNewSite({ name: "", domain: "", technology: "static" });
    setShowNewSite(false);
    await fetchData();
  };

  const handleLogout = () => { logout(); navigate("/login"); };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "var(--bg-primary)" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: "40px", height: "40px", border: "3px solid var(--border)", borderTopColor: "var(--pink)", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
        <p style={{ color: "var(--text-secondary)" }}>Chargement de CloudHost…</p>
      </div>
    </div>
  );

  const runningCount = sites.filter((s) => s.status === "running").length;

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "var(--bg-primary)" }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: "240px", flexShrink: 0,
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column",
        padding: "24px 16px",
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "36px", padding: "0 8px" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "10px",
            background: "var(--gradient)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Cloud size={20} color="white" />
          </div>
          <span style={{ fontSize: "18px", fontWeight: "700" }}>
            <span style={{ background: "var(--gradient)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Cloud</span>Host
          </span>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1 }}>
          {[
            { id: "dashboard", icon: Activity, label: "Dashboard" },
            { id: "sites",     icon: Globe,    label: "Mes Sites" },
            { id: "server",    icon: Server,   label: "Serveur" },
          ].map(({ id, icon: Icon, label }) => (
            <button key={id}
              onClick={() => setActiveTab(id)}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: "10px",
                padding: "10px 12px", borderRadius: "var(--radius-md)",
                border: "none", cursor: "pointer",
                background: activeTab === id ? "rgba(233,30,140,0.12)" : "transparent",
                color: activeTab === id ? "var(--pink-light)" : "var(--text-secondary)",
                fontSize: "14px", fontWeight: "500",
                fontFamily: "var(--font-sans)",
                transition: "all 0.2s",
                marginBottom: "4px",
                textAlign: "left",
              }}>
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        {/* User + logout */}
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: "16px" }}>
          <div style={{ padding: "0 8px", marginBottom: "12px" }}>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary)" }}>
              {user?.username}
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{user?.role}</div>
          </div>
          <button onClick={handleLogout} style={{
            width: "100%", display: "flex", alignItems: "center", gap: "10px",
            padding: "9px 12px", borderRadius: "var(--radius-md)",
            border: "none", cursor: "pointer",
            background: "transparent", color: "var(--text-muted)",
            fontSize: "13px", fontFamily: "var(--font-sans)", transition: "color 0.2s",
          }}>
            <LogOut size={15} /> Déconnexion
          </button>
        </div>
      </aside>

      {/* ── Contenu principal ── */}
      <main style={{ flex: 1, overflow: "auto", padding: "32px" }}>

        {/* ── TAB : DASHBOARD ── */}
        {activeTab === "dashboard" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
              <div>
                <h1 style={{ fontSize: "24px", fontWeight: "700", marginBottom: "4px" }}>
                  Bonjour, <span style={{ background: "var(--gradient)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{user?.username}</span> 👋
                </h1>
                <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
                  Voici l'état de votre infrastructure CloudHost
                </p>
              </div>
              <button onClick={fetchData} style={{
                display: "flex", alignItems: "center", gap: "6px",
                background: "var(--bg-card)", border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)", padding: "8px 14px",
                color: "var(--text-secondary)", fontSize: "13px",
                cursor: "pointer", fontFamily: "var(--font-sans)",
              }}>
                <RefreshCw size={13} /> Actualiser
              </button>
            </div>

            {/* Cartes résumé */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "16px", marginBottom: "24px" }}>
              <StatCard icon={Globe}      label="Sites actifs"     value={runningCount}            sub={`sur ${sites.length} total`}     color="var(--success)" />
              <StatCard icon={Cpu}        label="CPU"              value={`${stats?.cpu?.percent || 0}%`}  percent={stats?.cpu?.percent}  color="var(--orange)"  />
              <StatCard icon={MemoryStick} label="RAM utilisée"    value={`${stats?.memory?.percent || 0}%`} percent={stats?.memory?.percent} color="var(--pink)" />
              <StatCard icon={HardDrive}  label="Disque"           value={`${stats?.disk?.percent || 0}%`}  percent={stats?.disk?.percent}  color="var(--blue-light)" />
            </div>

            {/* Infos serveur */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              {/* Statut serveur */}
              <div style={cardStyle}>
                <h3 style={{ fontSize: "15px", fontWeight: "600", marginBottom: "18px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Server size={16} color="var(--blue-light)" /> Serveur AWS EC2
                </h3>
                {[
                  { label: "Hostname",   value: stats?.hostname || "—" },
                  { label: "OS",         value: stats?.os || "Ubuntu 24.04 LTS" },
                  { label: "Région",     value: stats?.network?.region || "us-east-1" },
                  { label: "Provider",   value: stats?.network?.provider || "AWS EC2" },
                  { label: "Uptime",     value: stats?.uptime || "—" },
                  { label: "CPUs",       value: stats?.cpu?.count || "—" },
                ].map(({ label, value }) => (
                  <div key={label} style={{
                    display: "flex", justifyContent: "space-between",
                    padding: "8px 0",
                    borderBottom: "1px solid var(--border)",
                    fontSize: "13px",
                  }}>
                    <span style={{ color: "var(--text-secondary)" }}>{label}</span>
                    <span style={{ color: "var(--text-primary)", fontFamily: "var(--font-mono)", fontSize: "12px" }}>{value}</span>
                  </div>
                ))}
              </div>

              {/* Activité récente */}
              <div style={cardStyle}>
                <h3 style={{ fontSize: "15px", fontWeight: "600", marginBottom: "18px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Zap size={16} color="var(--orange)" /> Activité récente
                </h3>
                {sites.slice(0, 5).map((site) => (
                  <div key={site.id} style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "9px 0", borderBottom: "1px solid var(--border)", fontSize: "13px",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      {site.status === "running"
                        ? <CheckCircle size={14} color="var(--success)" />
                        : <XCircle size={14} color="var(--error)" />}
                      <span style={{ color: "var(--text-primary)" }}>{site.name}</span>
                    </div>
                    <StatusBadge status={site.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB : SITES ── */}
        {activeTab === "sites" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: "700" }}>Mes Sites Web</h2>
              <button onClick={() => setShowNewSite(true)} style={{
                display: "flex", alignItems: "center", gap: "7px",
                background: "var(--gradient)", border: "none",
                borderRadius: "var(--radius-md)", padding: "10px 18px",
                color: "white", fontSize: "13px", fontWeight: "600",
                cursor: "pointer", fontFamily: "var(--font-sans)",
              }}>
                <Plus size={14} /> Nouveau site
              </button>
            </div>

            {/* Modal nouveau site */}
            {showNewSite && (
              <div style={{
                background: "var(--bg-card)", border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)", padding: "24px", marginBottom: "20px",
              }}>
                <h3 style={{ marginBottom: "18px", fontSize: "15px", fontWeight: "600" }}>Créer un nouveau site</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "12px", alignItems: "end" }}>
                  {[
                    { key: "name", placeholder: "Nom du site", label: "Nom" },
                    { key: "domain", placeholder: "monsite.cloudhost.io", label: "Domaine" },
                  ].map(({ key, placeholder, label }) => (
                    <div key={key}>
                      <label style={{ display: "block", fontSize: "12px", color: "var(--text-secondary)", marginBottom: "6px" }}>{label}</label>
                      <input value={newSite[key]} onChange={(e) => setNewSite((s) => ({ ...s, [key]: e.target.value }))}
                        placeholder={placeholder}
                        style={{ width: "100%", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "9px 12px", fontSize: "13px", color: "var(--text-primary)", fontFamily: "var(--font-sans)" }} />
                    </div>
                  ))}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "var(--text-secondary)", marginBottom: "6px" }}>Technologie</label>
                    <select value={newSite.technology} onChange={(e) => setNewSite((s) => ({ ...s, technology: e.target.value }))}
                      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "9px 12px", fontSize: "13px", color: "var(--text-primary)", fontFamily: "var(--font-sans)" }}>
                      <option value="static">HTML/CSS</option>
                      <option value="react">React</option>
                      <option value="nodejs">Node.js</option>
                    </select>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={handleCreateSite} style={{ background: "var(--gradient)", border: "none", borderRadius: "var(--radius-sm)", padding: "9px 16px", color: "white", fontSize: "13px", fontWeight: "600", cursor: "pointer", fontFamily: "var(--font-sans)" }}>
                      Créer
                    </button>
                    <button onClick={() => setShowNewSite(false)} style={{ background: "transparent", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "9px 12px", color: "var(--text-secondary)", fontSize: "13px", cursor: "pointer", fontFamily: "var(--font-sans)" }}>
                      Annuler
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Liste des sites */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {sites.map((site) => (
                <div key={site.id} style={{
                  ...cardStyle,
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <div style={{
                      width: "40px", height: "40px", borderRadius: "10px",
                      background: "var(--gradient-card)",
                      border: "1px solid var(--border)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <Globe size={18} color="var(--blue-light)" />
                    </div>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "2px" }}>{site.name}</div>
                      <div style={{ fontSize: "12px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{site.domain}</div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{
                      background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)",
                      borderRadius: "var(--radius-sm)", padding: "3px 9px",
                      fontSize: "11px", color: "var(--text-secondary)",
                    }}>{site.technology}</span>
                    <StatusBadge status={deploying[site.id] ? "deploying" : site.status} />
                    <button onClick={() => handleDeploy(site.id, site.name)}
                      disabled={deploying[site.id]}
                      style={{
                        display: "flex", alignItems: "center", gap: "5px",
                        background: deploying[site.id] ? "rgba(255,255,255,0.05)" : "rgba(34,197,94,0.1)",
                        border: `1px solid ${deploying[site.id] ? "var(--border)" : "rgba(34,197,94,0.3)"}`,
                        borderRadius: "var(--radius-sm)", padding: "6px 12px",
                        color: deploying[site.id] ? "var(--text-muted)" : "var(--success)",
                        fontSize: "12px", fontWeight: "600", cursor: "pointer", fontFamily: "var(--font-sans)",
                      }}>
                      {deploying[site.id] ? <><Clock size={12} /> Déploiement…</> : <><Play size={12} /> Déployer</>}
                    </button>
                    <button onClick={() => handleDelete(site.id)} style={{
                      display: "flex", alignItems: "center",
                      background: "transparent", border: "1px solid transparent",
                      borderRadius: "var(--radius-sm)", padding: "6px",
                      color: "var(--text-muted)", cursor: "pointer", transition: "color 0.2s",
                    }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB : SERVEUR ── */}
        {activeTab === "server" && stats && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "24px" }}>Statut du Serveur</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>

              {/* CPU */}
              <div style={cardStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                  <Cpu size={20} color="var(--orange)" />
                  <h3 style={{ fontSize: "15px", fontWeight: "600" }}>Processeur</h3>
                </div>
                <div style={{ fontSize: "36px", fontWeight: "700", marginBottom: "10px", background: "var(--gradient)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  {stats.cpu.percent}%
                </div>
                <ProgressBar value={stats.cpu.percent} color="var(--orange)" />
                <div style={{ marginTop: "12px", fontSize: "12px", color: "var(--text-secondary)" }}>
                  {stats.cpu.count} vCPU — {stats.cpu.model}
                </div>
              </div>

              {/* RAM */}
              <div style={cardStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                  <MemoryStick size={20} color="var(--pink)" />
                  <h3 style={{ fontSize: "15px", fontWeight: "600" }}>Mémoire RAM</h3>
                </div>
                <div style={{ fontSize: "36px", fontWeight: "700", marginBottom: "10px", background: "var(--gradient)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  {stats.memory.percent}%
                </div>
                <ProgressBar value={stats.memory.percent} color="var(--pink)" />
                <div style={{ marginTop: "12px", fontSize: "12px", color: "var(--text-secondary)" }}>
                  {stats.memory.used} Mo utilisés / {stats.memory.total} Mo total
                </div>
              </div>

              {/* Disque */}
              <div style={cardStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                  <HardDrive size={20} color="var(--blue-light)" />
                  <h3 style={{ fontSize: "15px", fontWeight: "600" }}>Disque</h3>
                </div>
                <div style={{ fontSize: "36px", fontWeight: "700", marginBottom: "10px", background: "var(--gradient)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  {stats.disk.percent}%
                </div>
                <ProgressBar value={stats.disk.percent} color="var(--blue-light)" />
                <div style={{ marginTop: "12px", fontSize: "12px", color: "var(--text-secondary)" }}>
                  {stats.disk.used} utilisés / {stats.disk.total} total
                </div>
              </div>

              {/* Réseau */}
              <div style={cardStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                  <Wifi size={20} color="var(--success)" />
                  <h3 style={{ fontSize: "15px", fontWeight: "600" }}>Réseau & Infra</h3>
                </div>
                {[
                  { label: "Statut",   value: "● En ligne", color: "var(--success)" },
                  { label: "Provider", value: stats.network.provider },
                  { label: "Région",   value: stats.network.region },
                  { label: "Uptime",   value: stats.uptime },
                  { label: "Hostname", value: stats.hostname },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{
                    display: "flex", justifyContent: "space-between",
                    padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: "13px",
                  }}>
                    <span style={{ color: "var(--text-secondary)" }}>{label}</span>
                    <span style={{ color: color || "var(--text-primary)", fontFamily: "var(--font-mono)", fontSize: "12px" }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
