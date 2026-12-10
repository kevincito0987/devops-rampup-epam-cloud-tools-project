variable "azure_subscription_id" {
  description = "ID de suscripción de Azure (opcional si ya está seleccionado en az login)"
  type        = string
  default     = ""
}

variable "azure_location" {
  description = "Región única de Azure para mantener latencia baja y cuidar créditos"
  type        = string
  default     = "eastus"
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

variable "vnet_address_space" {
  description = "CIDR principal de la Virtual Network"
  type        = list(string)
  default     = ["10.0.0.0/16"]
}

variable "public_subnet_cidr" {
  description = "CIDR de la subred pública (Load Balancer y Bastion VM)"
  type        = string
  default     = "10.0.1.0/24"
}

variable "private_app_subnet_cidr" {
  description = "CIDR de la subred privada para VMs de API y UI"
  type        = string
  default     = "10.0.2.0/24"
}

variable "private_db_subnet_cidr" {
  description = "CIDR de la subred privada para MySQL Flexible Server"
  type        = string
  default     = "10.0.3.0/24"
}

variable "ssh_allowed_cidr" {
  description = "CIDR o IP pública permitida para SSH al Bastion VM (ej. 181.x.x.x/32)"
  type        = string
  default     = "0.0.0.0/0"
}

variable "admin_ssh_public_key" {
  description = "Clave pública SSH (ej. ssh-ed25519 AAAA... o contenido de ~/.ssh/id_ed25519.pub)"
  type        = string
  default     = ""
}

variable "vm_admin_username" {
  description = "Usuario administrador en las VMs Linux"
  type        = string
  default     = "azureuser"
}

variable "vm_size" {
  description = "Tamaño económico de VM Linux para laboratorio"
  type        = string
  default     = "Standard_B1s"
}

variable "api_port" {
  description = "Puerto donde escucha movie-analyst-api"
  type        = number
  default     = 3030
}

variable "app_port" {
  description = "Puerto donde escucha movie-analyst-ui"
  type        = number
  default     = 5173
}

variable "db_name" {
  description = "Nombre inicial de la base de datos MySQL en schema 3FN"
  type        = string
  default     = "movie_analyst_3fn"
}

variable "db_username" {
  description = "Usuario administrador de Azure Database for MySQL"
  type        = string
  default     = "movie_admin"
}

variable "db_password" {
  description = "Contraseña de MySQL (pasar vía TF_VAR_db_password, nunca en Git)"
  type        = string
  sensitive   = true
  default     = ""
}

variable "db_sku_name" {
  description = "SKU económico para MySQL Flexible Server"
  type        = string
  default     = "B_Standard_B1ms"
}

variable "db_version" {
  description = "Versión de MySQL Flexible Server"
  type        = string
  default     = "8.0.21"
}

variable "db_storage_gb" {
  description = "Tamaño de almacenamiento en GB para MySQL"
  type        = number
  default     = 20
}

variable "blob_temp_retention_days" {
  description = "Días de retención antes de eliminar blobs con prefijo temp/"
  type        = number
  default     = 7
}