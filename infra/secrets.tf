resource "tls_private_key" "backend" {
  algorithm = "RSA"
  rsa_bits  = 2048
}

resource "tls_self_signed_cert" "backend" {
  private_key_pem = tls_private_key.backend.private_key_pem

  subject {
    common_name  = "${var.project}-backend"
    organization = "SahaNetra"
  }

  validity_period_hours = 8760
  allowed_uses = [
    "key_encipherment",
    "digital_signature",
    "server_auth",
  ]
}

locals {
  placeholder_secrets = {
    SESSION_SECRET         = "UNSET"
    TEACHER1_USERNAME      = "UNSET"
    TEACHER1_PASSWORD_HASH = "UNSET"
    TEACHER2_USERNAME      = "UNSET"
    TEACHER2_PASSWORD_HASH = "UNSET"
    ADMIN_USERNAME         = "UNSET"
    ADMIN_PASSWORD_HASH    = "UNSET"
    LIVEKIT_URL            = "UNSET"
    LIVEKIT_API_KEY        = "UNSET"
    LIVEKIT_API_SECRET     = "UNSET"
  }
}

resource "aws_ssm_parameter" "placeholder" {
  for_each = local.placeholder_secrets

  name  = "/${var.project}/${each.key}"
  type  = "SecureString"
  value = each.value

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_ssm_parameter" "tls_cert" {
  name  = "/${var.project}/TLS_CERT"
  type  = "SecureString"
  value = tls_self_signed_cert.backend.cert_pem
}

resource "aws_ssm_parameter" "tls_key" {
  name  = "/${var.project}/TLS_KEY"
  type  = "SecureString"
  value = tls_private_key.backend.private_key_pem
}
