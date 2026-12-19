module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "~> 20.31"

  cluster_name = var.cluster_name
  vpc_id       = var.vpc_id
  subnet_ids   = var.subnet_ids

  # The module's default is a private-only API endpoint, which GitHub-hosted runners
  # cannot reach. Public access is still protected by IAM + the access entries below.
  cluster_endpoint_public_access = true

  # lets you run kubectl as the user who ran terraform
  enable_cluster_creator_admin_permissions = true

  # lets the GitHub Actions deploy role run kubectl in the default namespace
  access_entries = {
    github_deploy = {
      principal_arn = var.deploy_role_arn
      policy_associations = {
        edit = {
          policy_arn   = "arn:aws:eks::aws:cluster-access-policy/AmazonEKSEditPolicy"
          access_scope = { type = "namespace", namespaces = ["default"] }
        }
      }
    }
  }

  # lets the database get a disk (PersistentVolumeClaim)
  cluster_addons = {
    aws-ebs-csi-driver = {}
  }

  eks_managed_node_groups = {
    default = {
      instance_types = [var.node_instance_type]
      min_size       = 1
      max_size       = 3
      desired_size   = var.node_desired_size

      iam_role_additional_policies = {
        ebs = "arn:aws:iam::aws:policy/service-role/AmazonEBSCSIDriverPolicy"
      }
    }
  }
}