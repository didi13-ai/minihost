# ============================================================
# Outputs Terraform - Informations de l'infrastructure créée
# ============================================================

output "instance_id" {
  description = "ID de l'instance EC2"
  value       = aws_instance.cloudhost_server.id
}

output "public_ip" {
  description = "Adresse IP publique de l'instance EC2"
  value       = aws_instance.cloudhost_server.public_ip
}

output "public_dns" {
  description = "DNS public de l'instance EC2"
  value       = aws_instance.cloudhost_server.public_dns
}

output "security_group_id" {
  description = "ID du Security Group"
  value       = aws_security_group.cloudhost_sg.id
}

output "ssh_command" {
  description = "Commande SSH pour se connecter au serveur"
  value       = "ssh -i ~/.ssh/vockey.pem ubuntu@${aws_instance.cloudhost_server.public_ip}"
}

output "app_url" {
  description = "URL d'accès à l'application CloudHost"
  value       = "http://${aws_instance.cloudhost_server.public_ip}"
}

output "api_url" {
  description = "URL de l'API backend"
  value       = "http://${aws_instance.cloudhost_server.public_ip}:3001/api"
}
