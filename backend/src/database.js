// ============================================================
// CLOUDHOST - Configuration base de données SQLite
// ============================================================

const Database = require("better-sqlite3");
const path = require("path");
const bcrypt = require("bcryptjs");

const DB_PATH = path.join(__dirname, "../../data/cloudhost.db");

// Création et initialisation de la base de données
const db = new Database(DB_PATH);

// Activation des foreign keys
db.pragma("foreign_keys = ON");

// --- Création des tables ---
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    username  TEXT    NOT NULL UNIQUE,
    email     TEXT    NOT NULL UNIQUE,
    password  TEXT    NOT NULL,
    role      TEXT    NOT NULL DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sites (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    name        TEXT    NOT NULL,
    domain      TEXT    NOT NULL UNIQUE,
    status      TEXT    NOT NULL DEFAULT 'stopped',
    technology  TEXT    NOT NULL DEFAULT 'static',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    deployed_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS deployments (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    site_id    INTEGER NOT NULL,
    status     TEXT    NOT NULL DEFAULT 'pending',
    message    TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (site_id) REFERENCES sites(id)
  );
`);

// --- Données initiales (seed) ---
const existingAdmin = db
  .prepare("SELECT id FROM users WHERE username = ?")
  .get("admin");

if (!existingAdmin) {
  const hashedPassword = bcrypt.hashSync("admin123", 10);

  db.prepare(
    "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)"
  ).run("admin", "admin@cloudhost.local", hashedPassword, "admin");

  // Sites de démonstration
  const adminUser = db
    .prepare("SELECT id FROM users WHERE username = ?")
    .get("admin");

  const insertSite = db.prepare(
    "INSERT INTO sites (user_id, name, domain, status, technology) VALUES (?, ?, ?, ?, ?)"
  );

  insertSite.run(adminUser.id, "Mon Portfolio", "portfolio.cloudhost.io", "running", "react");
  insertSite.run(adminUser.id, "Blog Personnel", "blog.cloudhost.io", "running", "nodejs");
  insertSite.run(adminUser.id, "API E-commerce", "api.cloudhost.io", "stopped", "nodejs");
  insertSite.run(adminUser.id, "Landing Page", "promo.cloudhost.io", "running", "static");

  console.log("✅ Base de données initialisée avec les données de démo");
}

module.exports = db;
