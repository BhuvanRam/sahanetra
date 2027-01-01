output "aws_region" {
  value = var.aws_region
}

output "amplify_app_id" {
  value = aws_amplify_app.frontend.id
}

output "amplify_default_domain" {
  value = "https://main.${aws_amplify_app.frontend.default_domain}"
}

output "backend_ecr_repository_url" {
  value = aws_ecr_repository.backend.repository_url
}

output "ecs_cluster_name" {
  value = aws_ecs_cluster.main.name
}

output "ecs_service_name" {
  value = aws_ecs_service.backend.name
}

output "ecs_desired_count" {
  value = var.ecs_desired_count
}

output "summaries_bucket" {
  value = aws_s3_bucket.summaries.bucket
}

output "github_deploy_role_arn" {
  value = aws_iam_role.github_deploy.arn
}

output "backend_https_url" {
  value = var.backend_https_url
}

output "ssm_parameter_prefix" {
  value = "/${var.project}/"
}
