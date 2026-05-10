const express = require("express");
const db = require("../database");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// GET /api/sites - Liste des sites de l'utilisateur
router.get("/", authMiddleware, (req, res) => {
  const sites = db
    .prepare("SELECT * FROM sites WHERE user_id = ? ORDER BY created_at DESC")
    .all(req.user.id);

  res.json({ success: true, sites });
});

// POST /api/sites - Créer un nouveau site
router.post("/", authMiddleware, (req, res) => {
  const { name, domain, technology } = req.body;

  if (!name || !domain) {
    return res.status(400).json({ error: "Nom et domaine sont obligatoires." });
  }

  const existing = db.prepare("SELECT id FROM sites WHERE domain = ?").get(domain);
  if (existing) {
    return res.status(409).json({ error: "Ce domaine est déjà utilisé." });
  }

  const result = db
    .prepare(
      "INSERT INTO sites (user_id, name, domain, status, technology) VALUES (?, ?, ?, ?, ?)"
    )
    .run(req.user.id, name, domain, "stopped", technology || "static");

  const newSite = db.prepare("SELECT * FROM sites WHERE id = ?").get(result.lastInsertRowid);

  res.status(201).json({ success: true, site: newSite });
});

// POST /api/sites/:id/deploy - Déployer un site (simulation)
router.post("/:id/deploy", authMiddleware, (req, res) => {
  const { id } = req.params;

  const site = db
    .prepare("SELECT * FROM sites WHERE id = ? AND user_id = ?")
    .get(id, req.user.id);

  if (!site) {
    return res.status(404).json({ error: "Site non trouvé." });
  }

  // Simulation d'un déploiement (délai fictif)
  setTimeout(() => {
    db.prepare(
      "UPDATE sites SET status = 'running', deployed_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).run(id);

    db.prepare(
      "INSERT INTO deployments (site_id, status, message) VALUES (?, ?, ?)"
    ).run(id, "success", `Déploiement réussi - ${new Date().toLocaleString("fr-FR")}`);
  }, 2000);

  res.json({
    success: true,
    message: `Déploiement de "${site.name}" lancé avec succès.`,
    status: "deploying",
  });
});

// DELETE /api/sites/:id - Supprimer un site
router.delete("/:id", authMiddleware, (req, res) => {
  const { id } = req.params;

  const site = db
    .prepare("SELECT * FROM sites WHERE id = ? AND user_id = ?")
    .get(id, req.user.id);

  if (!site) {
    return res.status(404).json({ error: "Site non trouvé." });
  }

  db.prepare("DELETE FROM deployments WHERE site_id = ?").run(id);
  db.prepare("DELETE FROM sites WHERE id = ?").run(id);

  res.json({ success: true, message: "Site supprimé avec succès." });
});

// GET /api/sites/:id/deployments - Historique des déploiements
router.get("/:id/deployments", authMiddleware, (req, res) => {
  const { id } = req.params;

  const deployments = db
    .prepare("SELECT * FROM deployments WHERE site_id = ? ORDER BY created_at DESC LIMIT 10")
    .all(id);

  res.json({ success: true, deployments });
});

module.exports = router;
