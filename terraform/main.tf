# ============================================================
# CLOUDHOST - Infrastructure AWS avec Terraform
# Projet Universitaire L2 RSI - Mini Plateforme d'Hébergement
# ============================================================

# --- Security Group ---
resource "aws_security_group" "cloudhost_sg" {
  name        = "${var.project_name}-security-group"
  description = "Security Group pour la plateforme CloudHost"

  # SSH - Administration du serveur
  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTP - Trafic web
  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTPS - Trafic web sécurisé
  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Port 3001 - API Backend (accès direct pendant le dev)
  ingress {
    description = "Backend API"
    from_port   = 3001
    to_port     = 3001
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Tout le trafic sortant est autorisé
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "${var.project_name}-sg"
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

# --- Instance EC2 ---
resource "aws_instance" "cloudhost_server" {
  ami                         = var.ami_id
  instance_type               = var.instance_type
  key_name                    = var.key_name
  vpc_security_group_ids      = [aws_security_group.cloudhost_sg.id]
  associate_public_ip_address = true

  # Script d'initialisation : installation des outils de base
  user_data = <<-EOF
    #!/bin/bash
    # Mise à jour du système
    apt-get update -y
    apt-get upgrade -y

    # Installation des outils essentiels
    apt-get install -y curl wget git unzip software-properties-common

    # Installation de Node.js LTS (via NodeSource)
    curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
    apt-get install -y nodejs

    # Installation de PM2 (gestionnaire de processus Node.js)
    npm install -g pm2

    # Installation de Nginx
    apt-get install -y nginx

    # Activation et démarrage de Nginx
    systemctl enable nginx
    systemctl start nginx

    # Création du répertoire de l'application
    mkdir -p /var/www/cloudhost
    chown -R ubuntu:ubuntu /var/www/cloudhost

    # Marqueur de fin d'initialisation
    echo "CLOUDHOST_INIT_DONE" > /tmp/init_done.txt
  EOF

  root_block_device {
    volume_type           = "gp2"
    volume_size           = 20
    delete_on_termination = true
  }

  tags = {
    Name        = "${var.project_name}-server"
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
    OS          = "Ubuntu-24.04"
  }
}
