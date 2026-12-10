locals {
  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
    BudgetTier  = "AzureForStudents-100USD"
  }

  # Storage account names must be lowercase alphanumeric and <= 24 chars
  normalized_prefix = lower(replace("${var.project_name}${var.environment}", "/[^a-z0-9]/", ""))
  storage_prefix    = substr(local.normalized_prefix, 0, min(14, length(local.normalized_prefix)))
}