# ☁️ CloudHost — Mini Plateforme d'Hébergement Web

> **Projet Universitaire — L2 Réseau et Services Informatiques**  
> Infrastructure automatisée AWS avec Terraform, CI/CD GitHub Actions, React.js + Node.js

---

## 🎯 Objectif du projet

Création d'une mini plateforme d'hébergement web inspirée d'**AlwaysData**, avec une infrastructure entièrement automatisée sur AWS.

### Technologies utilisées

| Couche | Technologie |
|--------|-------------|
| Infrastructure | **Terraform** + **AWS EC2** |
| OS Serveur | **Ubuntu 24.04 LTS** |
| CI/CD | **GitHub Actions** |
| Frontend | **React.js** + **Vite** |
| Backend | **Node.js** + **Express.js** |
| Base de données | **SQLite** (better-sqlite3) |
| Reverse Proxy | **Nginx** |
| Gestionnaire processus | **PM2** |

---

## 🗂️ Arborescence du projet

```
cloudhost-project/
├── .github/
│   └── workflows/
│       └── deploy.yml          ← Pipeline CI/CD (3 jobs)
│
├── terraform/
│   ├── provider.tf             ← Configuration AWS provider
│   ├── main.tf                 ← EC2 + Security Group
│   ├── variables.tf            ← Variables Terraform
│   └── outputs.tf              ← IP publique + infos
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── AuthContext.jsx ← Gestion authentification
│   │   ├── pages/
│   │   │   ├── Login.jsx       ← Page de connexion
│   │   │   └── Dashboard.jsx   ← Dashboard principal
│   │   ├── App.jsx             ← Router React
│   │   ├── main.jsx            ← Point d'entrée
│   │   └── index.css           ← Styles globaux
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js         ← Login / Register
│   │   │   ├── server.js       ← Stats CPU/RAM/Disque
│   │   │   └── sites.js        ← CRUD sites + déploiement
│   │   ├── middleware/
│   │   │   └── auth.js         ← Middleware JWT
│   │   ├── database.js         ← SQLite + seed data
│   │   └── index.js            ← Serveur Express
│   ├── ecosystem.config.js     ← Config PM2
│   ├── .env.example
│   └── package.json
│
├── scripts/
│   ├── setup-server.sh         ← Installation serveur Ubuntu
│   ├── deploy.sh               ← Déploiement manuel
│   └── nginx.conf              ← Config Nginx commentée
│
└── README.md
```

---

## 🚀 Déploiement étape par étape

### Prérequis

- Compte **AWS Academy** actif
- **Terraform** installé (`terraform -v`)
- **Node.js 20+** installé (`node -v`)
- **Git** + compte GitHub

---

### Étape 1 — Cloner et configurer le projet

```bash
git clone https://github.com/VOTRE_USERNAME/cloudhost-project.git
cd cloudhost-project
```

---

### Étape 2 — Déploiement Terraform (Infrastructure AWS)

```bash
cd terraform

# Initialiser Terraform
terraform init

# Configurer les credentials AWS Academy
export AWS_ACCESS_KEY_ID="VOTRE_ACCESS_KEY"
export AWS_SECRET_ACCESS_KEY="VOTRE_SECRET_KEY"
export AWS_SESSION_TOKEN="VOTRE_SESSION_TOKEN"

# Voir le plan d'exécution
terraform plan

# Créer l'infrastructure
terraform apply

# Récupérer l'IP publique
terraform output public_ip
```

> 💡 **AWS Academy** : Les credentials se trouvent dans "AWS Details" > "Show"

---

### Étape 3 — Connexion SSH au serveur

```bash
# Télécharger vockey.pem depuis AWS Academy
chmod 400 vockey.pem

# Se connecter
ssh -i vockey.pem ubuntu@<IP_PUBLIQUE>
```

---

### Étape 4 — Installation manuelle du serveur (optionnel)

```bash
# Sur l'instance EC2
sudo bash scripts/setup-server.sh
```

---

### Étape 5 — CI/CD avec GitHub Actions

#### Configurer les Secrets GitHub

Dans votre repo GitHub → **Settings** → **Secrets and variables** → **Actions** :

| Secret | Valeur |
|--------|--------|
| `AWS_ACCESS_KEY_ID` | Clé d'accès AWS Academy |
| `AWS_SECRET_ACCESS_KEY` | Clé secrète AWS Academy |
| `AWS_SESSION_TOKEN` | Token de session AWS Academy |
| `SSH_PRIVATE_KEY` | Contenu de `vockey.pem` |
| `EC2_HOST` | IP publique de l'instance EC2 |

#### Déclencher le pipeline

```bash
git add .
git commit -m "feat: déploiement initial CloudHost"
git push origin main
```

La pipeline se déclenche automatiquement sur chaque `push` vers `main`.

---

## 📋 Jobs GitHub Actions

```
Job 1 — Terraform
├── terraform init
├── terraform plan
└── terraform apply → récupère l'IP EC2

Job 2 — Setup Serveur
├── Attente démarrage EC2
├── Installation Node.js LTS
├── Installation PM2
├── Installation Nginx
└── Configuration reverse proxy

Job 3 — Déploiement Application
├── npm install (frontend)
├── npm run build (React → dist/)
├── SCP → /var/www/cloudhost/frontend/
├── SCP → /var/www/cloudhost/backend/
├── npm install (backend)
├── pm2 start (API Node.js)
└── nginx reload
```

---

## 🔧 Commandes utiles

### PM2 — Gestion des processus

```bash
pm2 status                    # Voir les processus
pm2 logs cloudhost-api        # Logs de l'API
pm2 restart cloudhost-api     # Redémarrer l'API
pm2 stop cloudhost-api        # Arrêter l'API
pm2 monit                     # Monitoring en temps réel
```

### Nginx — Gestion du serveur web

```bash
sudo nginx -t                  # Tester la configuration
sudo systemctl reload nginx    # Recharger sans couper
sudo systemctl status nginx    # Statut du service
sudo tail -f /var/log/nginx/cloudhost_access.log  # Logs
```

### Terraform — Infrastructure

```bash
terraform show        # État actuel
terraform output      # Afficher les outputs
terraform destroy     # ⚠️ Supprimer l'infrastructure
```

---

## 🌐 Accès à l'application

Après déploiement réussi :

- **Application** : `http://<IP_EC2>`
- **API Health**  : `http://<IP_EC2>/api/health`
- **Identifiants demo** : `admin` / `admin123`

---

## 🔐 Sécurité AWS — Security Group

| Port | Protocole | Usage |
|------|-----------|-------|
| 22 | TCP | SSH (administration) |
| 80 | TCP | HTTP (application web) |
| 443 | TCP | HTTPS (futur) |
| 3001 | TCP | API Backend (dev) |

---

## 📚 Architecture technique

```
Internet
    │
    ▼
[AWS Security Group]
    │
    ▼
[EC2 t2.large — Ubuntu 24.04]
    │
    ├── [Nginx :80]  ← Reverse Proxy
    │       │
    │       ├── /         → /var/www/cloudhost/frontend/ (React)
    │       └── /api/     → localhost:3001 (Node.js)
    │
    └── [Node.js :3001]  ← Express API
            │
            └── [SQLite]  ← Base de données
```

---

*Projet réalisé dans le cadre du cours de Réseau et Services Informatiques — L2 RSI*
