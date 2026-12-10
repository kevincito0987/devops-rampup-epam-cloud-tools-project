resource "random_string" "storage_suffix" {
  length  = 6
  special = false
  upper   = false
}

resource "azurerm_storage_account" "assets" {
  name                     = "${local.storage_prefix}${random_string.storage_suffix.result}"
  resource_group_name      = azurerm_resource_group.main.name
  location                 = azurerm_resource_group.main.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  account_kind             = "StorageV2"
  min_tls_version          = "TLS1_2"

  blob_properties {
    delete_retention_policy {
      days = 7
    }
  }

  tags = local.common_tags
}

resource "azurerm_storage_container" "assets" {
  name                  = "movie-analyst-assets"
  storage_account_id    = azurerm_storage_account.assets.id
  container_access_type = "private"
}

resource "azurerm_storage_management_policy" "temp_cleanup" {
  storage_account_id = azurerm_storage_account.assets.id

  rule {
    name    = "cleanup-temp-blobs"
    enabled = true

    filters {
      prefix_match = ["${azurerm_storage_container.assets.name}/temp/"]
      blob_types   = ["blockBlob"]
    }

    actions {
      base_blob {
        delete_after_days_since_modification_greater_than = var.blob_temp_retention_days
      }
    }
  }
}