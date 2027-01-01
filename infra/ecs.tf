resource "aws_ecs_cluster" "main" {
  name = "${var.project}-cluster"
}

resource "aws_ecs_task_definition" "backend" {
  family                   = "${var.project}-backend"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = "1024"
  memory                   = "2048"
  execution_role_arn       = aws_iam_role.execution.arn
  task_role_arn            = aws_iam_role.task.arn

  container_definitions = jsonencode([
    {
      name      = "backend"
      image     = "${aws_ecr_repository.backend.repository_url}:${var.backend_image_tag}"
      essential = true
      portMappings = [
        {
          containerPort = 443
          hostPort      = 443
          protocol      = "tcp"
        }
      ]
      environment = [
        { name = "PORT", value = "443" },
        { name = "STORAGE", value = "s3" },
        { name = "AWS_REGION", value = var.aws_region },
        { name = "SUMMARIES_BUCKET", value = aws_s3_bucket.summaries.bucket },
        { name = "COOKIE_SECURE", value = "true" },
        { name = "CORS_ORIGINS", value = "https://${aws_amplify_branch.main.branch_name}.${aws_amplify_app.frontend.default_domain}" },
      ]
      secrets = concat(
        [
          { name = "TLS_CERT", valueFrom = aws_ssm_parameter.tls_cert.arn },
          { name = "TLS_KEY", valueFrom = aws_ssm_parameter.tls_key.arn },
        ],
        [
          for name, parameter in aws_ssm_parameter.placeholder : {
            name      = name
            valueFrom = parameter.arn
          }
        ]
      )
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          awslogs-group         = aws_cloudwatch_log_group.backend.name
          awslogs-region        = var.aws_region
          awslogs-stream-prefix = "backend"
        }
      }
      healthCheck = {
        command     = ["CMD-SHELL", "node -e \"process.env.NODE_TLS_REJECT_UNAUTHORIZED='0';fetch('https://127.0.0.1/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))\""]
        interval    = 30
        timeout     = 5
        retries     = 3
        startPeriod = 20
      }
    }
  ])
}

resource "aws_ecs_service" "backend" {
  name            = "${var.project}-backend"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.backend.arn
  desired_count   = var.ecs_desired_count
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.public[*].id
    security_groups  = [aws_security_group.backend.id]
    assign_public_ip = true
  }

  lifecycle {
    ignore_changes = [desired_count]
  }
}
