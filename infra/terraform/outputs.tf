output "resource_group_name" {
  description = "Nombre del Resource Group en Azure"
  value       = azurerm_resource_group.main.name
}

output "load_balancer_public_ip" {
  description = "IP pública del Azure Load Balancer"
  value       = azurerm_public_ip.lb.ip_address
}

output "bastion_public_ip" {
  description = "IP pública del VM Bastion Host"
  value       = azurerm_public_ip.bastion.ip_address
}

output "api_host_private_ip" {
  description = "IP privada de la VM API Host"
  value       = azurerm_network_interface.api_host.private_ip_address
}

output "app_host_private_ip" {
  description = "IP privada de la VM UI Host"
  value       = azurerm_network_interface.app_host.private_ip_address
}

output "storage_account_name" {
  description = "Nombre del Azure Storage Account para assets"
  value       = azurerm_storage_account.assets.name
}

output "storage_container_name" {
  description = "Nombre del Blob Container para assets"
  value       = azurerm_storage_container.assets.name
}

output "mysql_fqdn" {
  description = "FQDN privado de Azure Database for MySQL Flexible Server"
  value       = try(azurerm_mysql_flexible_server.main[0].fqdn, null)
}

output "mysql_database_name" {
  description = "Nombre de la base de datos MySQL en 3FN"
  value       = try(azurerm_mysql_flexible_database.movie_analyst_3fn[0].name, null)
}