variable "aws_region" {
  type        = string
  description = "AWS region for every SahaNetra resource."
  default     = "eu-west-2"
}

variable "project" {
  type        = string
  description = "Name prefix for AWS resources."
  default     = "sahanetra"
}

variable "github_repository" {
  type        = string
  description = "GitHub owner/name allowed to assume the deploy role."
  default     = "BhuvanRam/sahanetra"
}

variable "github_oidc_sub" {
  type        = string
  description = "Immutable GitHub OIDC subject for applies from main."
  default     = "repo:BhuvanRam@17778940/sahanetra@1520771189:ref:refs/heads/main"
}

variable "create_github_oidc_provider" {
  type        = bool
  description = "Create the account GitHub OIDC provider. Set false if it already exists."
  default     = true
}

variable "backend_image_tag" {
  type        = string
  description = "ECR image tag for the Node backend."
  default     = "latest"
}

variable "backend_https_url" {
  type        = string
  description = "HTTPS origin of a running backend task, with no trailing slash. Empty keeps the Amplify /api rewrite off while the service is scaled to zero."
  default     = ""
}

variable "ecs_desired_count" {
  type        = number
  description = "Idle desired count. Keep 0 unless a review needs a running task."
  default     = 0
}
