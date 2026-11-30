resource "aws_db_subnet_group" "main" {
  count = length(var.rds_private_subnet_ids) >= 2 ? 1 : 0

  name       = "${var.project_name}-${var.environment}-db-subnets"
  subnet_ids = var.rds_private_subnet_ids

  tags = {
    Name = "${var.project_name}-db-subnet-group"
  }
}

resource "aws_db_instance" "mysql" {
  count = length(var.rds_private_subnet_ids) >= 2 && length(var.rds_security_group_ids) > 0 && var.db_password != "" ? 1 : 0

  identifier = "${var.project_name}-${var.environment}-mysql"

  engine         = "mysql"
  engine_version = var.db_engine_version
  instance_class = var.db_instance_class

  allocated_storage = var.db_allocated_storage
  storage_type      = "gp3"
  storage_encrypted = true

  db_name  = var.db_name
  username = var.db_username
  password = var.db_password
  port     = 3306

  db_subnet_group_name   = aws_db_subnet_group.main[0].name
  vpc_security_group_ids = var.rds_security_group_ids
  publicly_accessible    = false
  multi_az               = false

  # Ahorro de costos y limpieza rápida en entorno de laboratorio/pruebas
  backup_retention_period = 0
  skip_final_snapshot     = true
  deletion_protection     = false

  tags = {
    Name   = "${var.project_name}-rds-mysql-3fn"
    Schema = "3FN"
  }
}