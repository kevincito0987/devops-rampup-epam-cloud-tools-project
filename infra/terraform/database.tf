resource "azurerm_private_dns_zone" "mysql" {
  count = var.db_password != "" ? 1 : 0

  name                = "${var.project_name}-${var.environment}.mysql.database.azure.com"
  resource_group_name = azurerm_resource_group.main.name
  tags                = local.common_tags
}

resource "azurerm_private_dns_zone_virtual_network_link" "mysql" {
  count = var.db_password != "" ? 1 : 0

  name                  = "pdns-link-${var.project_name}-${var.environment}"
  resource_group_name   = azurerm_resource_group.main.name
  private_dns_zone_name = azurerm_private_dns_zone.mysql[0].name
  virtual_network_id    = azurerm_virtual_network.main.id
  registration_enabled  = false
  tags                  = local.common_tags
}

resource "azurerm_mysql_flexible_server" "main" {
  count = var.db_password != "" ? 1 : 0

  name                   = "mysql-${var.project_name}-${var.environment}-${random_string.storage_suffix.result}"
  resource_group_name    = azurerm_resource_group.main.name
  location               = azurerm_resource_group.main.location
  administrator_login    = var.db_username
  administrator_password = var.db_password
  sku_name               = var.db_sku_name
  version                = var.db_version

  delegated_subnet_id          = azurerm_subnet.private_db.id
  private_dns_zone_id          = azurerm_private_dns_zone.mysql[0].id
  backup_retention_days        = 7
  geo_redundant_backup_enabled = false

  storage {
    size_gb = var.db_storage_gb
    iops    = 360
  }

  tags = merge(local.common_tags, { Schema = "3FN" })

  depends_on = [azurerm_private_dns_zone_virtual_network_link.mysql]
}

resource "azurerm_mysql_flexible_database" "movie_analyst_3fn" {
  count = var.db_password != "" ? 1 : 0

  name                = var.db_name
  resource_group_name = azurerm_resource_group.main.name
  server_name         = azurerm_mysql_flexible_server.main[0].name
  charset             = "utf8mb4"
  collation           = "utf8mb4_unicode_ci"
}