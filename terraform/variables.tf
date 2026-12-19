variable "region" {
  description = "AWS region to deploy into"
  type        = string
  default     = "us-east-1"
}

variable "cluster_name" {
  description = "Name of the EKS cluster"
  type        = string
  default     = "devops-quiz"
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "node_instance_type" {
  description = "EC2 instance type for the worker nodes"
  type        = string
  default     = "t3.medium"
}

variable "node_desired_size" {
  description = "Number of worker nodes to start with"
  type        = number
  default     = 1
}
variable "github_repo" {
  description = "GitHub repository (owner/name) allowed to deploy via OIDC"
  type        = string
  default     = "phanimaruthi/devops-quiz-platform"
}

variable "create_github_oidc_provider" {
  description = "Set to false if the AWS account already has the GitHub OIDC provider"
  type        = bool
  default     = true
}

variable "github_owner_id" {
  description = "Numeric GitHub account ID of the repo owner"
  type        = string
  default     = "169228284"
}

variable "github_repo_id" {
  description = "Numeric GitHub repository ID"
  type        = string
  default     = "1497315171"
}
