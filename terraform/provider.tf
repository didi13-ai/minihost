terraform {
  required_version = ">= 1.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region

  # AWS Academy : les credentials sont injectés automatiquement
  # via les variables d'environnement AWS_ACCESS_KEY_ID,
  # AWS_SECRET_ACCESS_KEY et AWS_SESSION_TOKEN
}
