variable "role_name" {
  description = "Name of the IAM role GitHub Actions will assume"
  type        = string
}

variable "github_repo" {
  description = "GitHub repository allowed to assume the role, as owner/name"
  type        = string
}

variable "github_branch" {
  description = "Only workflows running on this branch can assume the role"
  type        = string
  default     = "main"
}

variable "cluster_name" {
  description = "EKS cluster the role may describe (needed for aws eks update-kubeconfig)"
  type        = string
}

variable "region" {
  description = "AWS region of the cluster"
  type        = string
}

variable "create_oidc_provider" {
  description = "Set to false if this AWS account already has the GitHub OIDC provider (only one is allowed per account)"
  type        = bool
  default     = true
}

variable "github_owner_id" {
  description = "Numeric GitHub account ID of the repo owner (GitHub now puts it in the OIDC subject)"
  type        = string
}

variable "github_repo_id" {
  description = "Numeric GitHub repository ID (GitHub now puts it in the OIDC subject)"
  type        = string
}
