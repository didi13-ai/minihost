const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "cloudhost_secret_key_2024";

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: "Token manquant. Accès refusé." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: "Token invalide ou expiré." });
  }
};

module.exports = authMiddleware;
