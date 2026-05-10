// ============================================================
// CLOUDHOST - Backend API (Node.js + Express.js)
// ============================================================

const express = require("express");
const cors = require("cors");
const os = require("os");
const path = require("path");
require("dotenv").config();

const db = require("./database");
const authRoutes = require("./routes/auth");
const serverRoutes = require("./routes/server");
const sitesRoutes = require("./routes/sites");

const app = express();
const PORT = process.env.PORT || 3001;

// --- Middlewares ---
app.use(cors());
app.use(express.json());

// --- Routes API ---
app.use("/api/auth", authRoutes);
app.use("/api/server", serverRoutes);
app.use("/api/sites", sitesRoutes);

// --- Route de santé (health check) ---
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "CloudHost API is running",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

// --- Démarrage du serveur ---
app.listen(PORT, () => {
  console.log(`✅ CloudHost API démarrée sur le port ${PORT}`);
  console.log(`📡 Environnement : ${process.env.NODE_ENV || "development"}`);
});

module.exports = app;
