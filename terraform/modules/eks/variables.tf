variable "cluster_name" {
  description = "Name of the EKS cluster"
  type        = string
}

variable "vpc_id" {
  description = "VPC the cluster runs in"
  type        = string
}

variable "subnet_ids" {
  description = "Private subnet IDs for the nodes"
  type        = list(string)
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
variable "deploy_role_arn" {
  description = "IAM role (GitHub Actions) allowed to deploy into the default namespace"
  type        = string
}
