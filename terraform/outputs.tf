output "cluster_name" {
  description = "EKS cluster name"
  value       = module.eks.cluster_name
}

output "cluster_endpoint" {
  description = "EKS API server endpoint"
  value       = module.eks.cluster_endpoint
}

output "configure_kubectl" {
  description = "Run this to point kubectl at the new cluster"
  value       = "aws eks update-kubeconfig --region ${var.region} --name ${module.eks.cluster_name}"
}
output "github_deploy_role_arn" {
  description = "Role the deploy workflow assumes (already saved as the AWS_ROLE_ARN secret by Terraform)"
  value       = module.github_oidc.role_arn
}
