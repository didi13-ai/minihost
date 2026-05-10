variable "aws_region" {
  description = "Région AWS utilisée pour le déploiement"
  type        = string
  default     = "us-east-1"
}

variable "instance_type" {
  description = "Type d'instance EC2"
  type        = string
  default     = "t2.large"
}

variable "ami_id" {
  description = "AMI Ubuntu 24.04 LTS pour us-east-1"
  type        = string
  default     = "ami-0e86e20dae9224db8" # Ubuntu 24.04 LTS us-east-1
}

variable "key_name" {
  description = "Nom de la clé SSH existante dans AWS Academy"
  type        = string
  default     = "vockey" # Clé par défaut d'AWS Academy
}

variable "project_name" {
  description = "Nom du projet (utilisé pour les tags)"
  type        = string
  default     = "cloudhost"
}

variable "environment" {
  description = "Environnement de déploiement"
  type        = string
  default     = "production"
}
