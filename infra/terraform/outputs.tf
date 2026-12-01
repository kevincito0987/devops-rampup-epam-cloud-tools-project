output "s3_assets_bucket_name" {
  description = "Nombre del bucket S3 para pósters, avatares y archivos/artefactos"
  value       = aws_s3_bucket.assets.bucket
}

output "s3_assets_bucket_arn" {
  description = "ARN del bucket S3"
  value       = aws_s3_bucket.assets.arn
}

output "rds_endpoint" {
  description = "Endpoint DNS de la instancia Amazon RDS MySQL"
  value       = try(aws_db_instance.mysql[0].address, null)
}

output "rds_port" {
  description = "Puerto de conexión de Amazon RDS MySQL"
  value       = try(aws_db_instance.mysql[0].port, null)
}

output "rds_db_name" {
  description = "Nombre de la base de datos creada en RDS"
  value       = try(aws_db_instance.mysql[0].db_name, null)
}

output "alb_dns_name" {
  description = "URL/DNS público del Application Load Balancer"
  value       = aws_lb.main.dns_name
}

output "bastion_public_ip" {
  description = "IP pública del EC2 Bastion Host"
  value       = aws_instance.bastion.public_ip
}

output "api_host_private_ip" {
  description = "IP privada de EC2 API Host"
  value       = aws_instance.api_host.private_ip
}

output "app_host_private_ip" {
  description = "IP privada de EC2 App Host"
  value       = aws_instance.app_host.private_ip
}