variable "aws_region" {
  description = "Región única de AWS para mantener latencia baja y evitar costos inter-región"
  type        = string
  default     = "us-east-2"
}

variable "project_name" {
  description = "Prefijo base del proyecto"
  type        = string
  default     = "movie-analyst"
}

variable "environment" {
  description = "Entorno de trabajo (dev, lab, staging)"
  type        = string
  default     = "lab"
}

variable "s3_temp_expiration_days" {
  description = "Días para expirar objetos en la carpeta temp/ del bucket S3"
  type        = number
  default     = 7
}

variable "rds_private_subnet_ids" {
  description = "Lista de al menos 2 IDs de subredes privadas en distintas AZs para el DB Subnet Group"
  type        = list(string)
  default     = []
}

variable "rds_security_group_ids" {
  description = "Lista de IDs de Security Groups permitidos para RDS (ej. SG del Backend API)"
  type        = list(string)
  default     = []
}

variable "db_name" {
  description = "Nombre inicial de la base de datos MySQL en RDS"
  type        = string
  default     = "movie_analyst_3fn"
}

variable "db_username" {
  description = "Usuario maestro de la base de datos MySQL"
  type        = string
  default     = "movie_admin"
}

variable "db_password" {
  description = "Contraseña maestra de RDS (pasar vía TF_VAR_db_password, nunca en Git)"
  type        = string
  sensitive   = true
  default     = ""
}

variable "db_instance_class" {
  description = "Clase de instancia pequeña para cuidar el presupuesto de créditos"
  type        = string
  default     = "db.t3.micro"
}

variable "db_allocated_storage" {
  description = "Almacenamiento inicial en GB para RDS gp3"
  type        = number
  default     = 20
}

variable "db_engine_version" {
  description = "Versión de MySQL en RDS (ajustar si tu región exige otra versión LTS)"
  type        = string
  default     = "8.0"
}

variable "ssh_allowed_cidr" {
  description = "CIDR permitido para SSH al Bastion (ej. 181.x.x.x/32)"
  type        = string
  default     = "0.0.0.0/0"
}

variable "ec2_key_name" {
  description = "Nombre del Key Pair existente en AWS EC2 (us-east-2) para SSH"
  type        = string
  default     = ""
}

variable "ec2_instance_type" {
  description = "Tipo de instancia EC2 austero para cuidar créditos"
  type        = string
  default     = "t3.micro"
}

variable "api_port" {
  description = "Puerto interno donde escucha movie-analyst-api"
  type        = number
  default     = 3030
}

variable "app_port" {
  description = "Puerto interno donde escucha movie-analyst-ui"
  type        = number
  default     = 5173
}