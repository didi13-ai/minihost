#!/bin/bash
# ============================================================
# CLOUDHOST - Script de déploiement manuel
# Usage : bash deploy.sh <IP_EC2>
# Exemple : bash deploy.sh 54.123.45.67
# ============================================================

set -e  # Arrêt si erreur

EC2_IP="${1:-$EC2_HOST}"
SSH_KEY="${SSH_KEY:-~/.ssh/vockey.pem}"

if [ -z "$EC2_IP" ]; then
    echo "❌ Erreur : IP EC2 manquante"
    echo "Usage : bash deploy.sh <IP_EC2>"
    exit 1
fi

echo "======================================"
echo "  CloudHost - Déploiement Manuel"
echo "  Serveur : $EC2_IP"
echo "======================================"

# --- Étape 1 : Build du frontend React ---
echo ""
echo "📦 [1/5] Build du frontend React..."
cd frontend
npm install --silent
npm run build
echo "✅ Build terminé → dist/"
cd ..

# --- Étape 2 : Déploiement des fichiers ---
echo ""
echo "📤 [2/5] Transfert des fichiers vers EC2..."
ssh -i "$SSH_KEY" ubuntu@"$EC2_IP" "mkdir -p /var/www/cloudhost/frontend /var/www/cloudhost/backend/data"
scp -i "$SSH_KEY" -r ./frontend/dist/*   ubuntu@"$EC2_IP":/var/www/cloudhost/frontend/
scp -i "$SSH_KEY" -r ./backend/src       ubuntu@"$EC2_IP":/var/www/cloudhost/backend/
scp -i "$SSH_KEY"    ./backend/package.json ubuntu@"$EC2_IP":/var/www/cloudhost/backend/
echo "✅ Fichiers transférés"

# --- Étape 3 : Installation des dépendances backend ---
echo ""
echo "⚙️  [3/5] Installation des dépendances Node.js..."
ssh -i "$SSH_KEY" ubuntu@"$EC2_IP" << 'ENDSSH'
cd /var/www/cloudhost/backend
cat > .env << 'EOF'
PORT=3001
NODE_ENV=production
JWT_SECRET=cloudhost_super_secret_jwt_key_2024
EOF
npm install --production
echo "✅ npm install terminé"
ENDSSH

# --- Étape 4 : Lancement avec PM2 ---
echo ""
echo "🚀 [4/5] Lancement de l'API avec PM2..."
ssh -i "$SSH_KEY" ubuntu@"$EC2_IP" << 'ENDSSH'
pm2 stop cloudhost-api 2>/dev/null || true
pm2 delete cloudhost-api 2>/dev/null || true
pm2 start /var/www/cloudhost/backend/src/index.js \
    --name "cloudhost-api" \
    --env production
pm2 save
pm2 status
ENDSSH

# --- Étape 5 : Rechargement Nginx ---
echo ""
echo "🔄 [5/5] Rechargement Nginx..."
ssh -i "$SSH_KEY" ubuntu@"$EC2_IP" "sudo systemctl reload nginx"

echo ""
echo "======================================"
echo "✅ Déploiement terminé avec succès !"
echo "======================================"
echo ""
echo "🌍 Application : http://$EC2_IP"
echo "📡 API Health  : http://$EC2_IP/api/health"
echo "🔐 Demo        : admin / admin123"
echo ""
