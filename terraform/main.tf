module "vpc" {
  source = "./modules/vpc"

  name         = "${var.cluster_name}-vpc"
  vpc_cidr     = var.vpc_cidr
  cluster_name = var.cluster_name
}

module "eks" {
  source = "./modules/eks"

  cluster_name       = var.cluster_name
  vpc_id             = module.vpc.vpc_id
  subnet_ids         = module.vpc.private_subnet_ids
  node_instance_type = var.node_instance_type
  node_desired_size  = var.node_desired_size
  deploy_role_arn    = module.github_oidc.role_arn
}

module "github_oidc" {
  source = "./modules/github-oidc"

  role_name            = "${var.cluster_name}-github-deploy"
  github_repo          = var.github_repo
  github_owner_id      = var.github_owner_id
  github_repo_id       = var.github_repo_id
  cluster_name         = var.cluster_name
  region               = var.region
  create_oidc_provider = var.create_github_oidc_provider
}

# Gives the deploy workflow the role to assume, so nothing is copied by hand
resource "github_actions_secret" "aws_role_arn" {
  repository  = split("/", var.github_repo)[1]
  secret_name = "AWS_ROLE_ARN"
  value       = module.github_oidc.role_arn
}
