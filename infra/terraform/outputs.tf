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