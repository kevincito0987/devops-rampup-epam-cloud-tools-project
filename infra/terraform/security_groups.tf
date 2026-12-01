# Security Group que representará al host/servicio del Backend API (movie-analyst-api)
resource "aws_security_group" "api_backend" {
  name        = "${var.project_name}-${var.environment}-api-sg"
  description = "Security group para el backend movie-analyst-api"
  vpc_id      = aws_vpc.main.id

  egress {
    description = "Salida general controlada para llamadas HTTP/HTTPS y consultas a RDS"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-api-sg"
  }
}

# Security Group de RDS MySQL: permite 3306 solo desde el Security Group del Backend API
resource "aws_security_group" "rds_mysql" {
  name        = "${var.project_name}-${var.environment}-rds-mysql-sg"
  description = "Permite puerto 3306 exclusivamente desde el Security Group de la API"
  vpc_id      = aws_vpc.main.id

  ingress {
    description     = "MySQL desde Backend API"
    from_port       = 3306
    to_port         = 3306
    protocol        = "tcp"
    security_groups = [aws_security_group.api_backend.id]
  }

  egress {
    description = "Salida restringida"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-rds-mysql-sg"
  }
}