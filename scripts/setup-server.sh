#!/bin/bash
# ============================================================
# CLOUDHOST - Script d'installation serveur Ubuntu 24.04
# À exécuter UNE SEULE FOIS sur l'instance EC2 fraîche
# Usage : sudo bash setup-server.sh
# ============================================================

set -e

echo "======================================"
echo "  CloudHost - Installation Serveur"
echo "  Ubuntu $(lsb_release -rs)"
echo "======================================"

# --- Mise à jour du système ---
echo ""
echo "[1/6] Mise à jour du système..."
apt-get update -y && apt-get upgrade -y
echo "✅ Système à jour"

# --- Installation des outils de base ---
echo ""
echo "[2/6] Installation des outils de base..."
apt-get install -y curl wget git unzip software-properties-common
echo "✅ Outils installés"

# --- Installation Node.js LTS ---
echo ""
echo "[3/6] Installation Node.js LTS..."
curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
apt-get install -y nodejs
echo "✅ Node.js $(node -v) installé"
echo "✅ npm $(npm -v) installé"

# --- Installation PM2 ---
echo ""
echo "[4/6] Installation PM2..."
npm install -g pm2
echo "✅ PM2 $(pm2 -v) installé"

# --- Installation Nginx ---
echo ""
echo "[5/6] Installation et configuration Nginx..."
apt-get install -y nginx
systemctl enable nginx
systemctl start nginx
echo "✅ Nginx installé et démarré"

# --- Création de la structure de fichiers ---
echo ""
echo "[6/6] Création de la structure de l'application..."
mkdir -p /var/www/cloudhost/frontend
mkdir -p /var/www/cloudhost/backend/data
chown -R ubuntu:ubuntu /var/www/cloudhost

# Configuration Nginx
cat > /etc/nginx/sites-available/cloudhost << 'NGINX'
server {
    listen 80;
    server_name _;
    root /var/www/cloudhost/frontend;
    index index.html;

    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
NGINX

ln -sf /etc/nginx/sites-available/cloudhost /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo ""
echo "======================================"
echo "✅ Serveur configuré avec succès !"
echo "======================================"
echo ""
echo "Versions installées :"
echo "  Node.js : $(node -v)"
echo "  npm     : $(npm -v)"
echo "  PM2     : $(pm2 -v)"
nginx -v 2>&1 | head -1 | sed 's/^/  Nginx   : /'
echo ""
echo "Répertoire application : /var/www/cloudhost/"
echo "Logs Nginx : /var/log/nginx/"
echo ""
