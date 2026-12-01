locals {
  effective_rds_subnet_ids = length(var.rds_private_subnet_ids) > 0 ? var.rds_private_subnet_ids : [
    aws_subnet.private_a.id,
    aws_subnet.private_b.id,
  ]

  effective_rds_sg_ids = length(var.rds_security_group_ids) > 0 ? var.rds_security_group_ids : [
    aws_security_group.rds_mysql.id,
  ]
}