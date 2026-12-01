# ☁️ Arquitectura Final en Azure — Movie Analyst

Documento técnico detallado de la arquitectura objetivo en **Microsoft Azure** para **Movie Analyst**, integrando **Terraform (`azurerm` IaC)**, **Bastion Host + Ansible**, **Azure Load Balancer / Application Gateway** para distribución de tráfico HTTP, **Azure Database for MySQL Flexible Server** en esquema **3FN**, **Azure Blob Storage** para activos/archivos, y el flujo operativo **Backend (`movie-analyst-api`) -> Frontend (`movie-analyst-ui`)**, bajo una política estricta de **ahorro de costos ($100 USD de créditos — Azure for Students)**.

---

## 🎯 ¿Por qué de Esta Arquitectura?

Esta arquitectura nace de la necesidad de pasar de esquemas de referencia estáticos o configuraciones manuales a un entorno **reproducible, seguro, mantenible y 100% gratuito dentro de créditos estudiantiles** para **Movie Analyst**:

- **Reproducibilidad y control:** Definir la infraestructura con **Terraform** y la configuración de hosts/servicios con **Ansible** evita depender de cambios manuales difíciles de repetir o auditar.
- **Entrada controlada y alta disponibilidad conceptual con Load Balancer:** Incorporar **Azure Load Balancer** permite desacoplar el punto de entrada público de las máquinas virtuales internas, gestionar enrutamiento HTTP hacia la UI y/o API, y aplicar mejores prácticas reales de arquitectura cloud.
- **Integridad de datos y escalabilidad funcional:** Conectar la API a **Azure Database for MySQL Flexible Server** con el modelo normalizado en **3FN** y delegar archivos/assets a **Azure Blob Storage** separa los datos relacionales de los recursos multimedia o artefactos.
- **Estabilidad operativa de punta a punta:** Asegurar que el backend (`movie-analyst-api`) sirva y responda antes de validar el consumo de la UI (`movie-analyst-ui`) evita errores de red o vistas vacías.
- **Cuidado del presupuesto estudiantil:** Con **$100 USD en créditos de Azure for Students** (sin tarjeta de crédito y con corte automático de facturación), cada componente está dimensionado al mínimo viable dentro de un único **Resource Group** (`azurerm_resource_group`) para destruirse limpiamente con `terraform destroy` al terminar las pruebas.

---

## 📊 Diagrama de Arquitectura Final

![Diagrama de arquitectura Azure de Movie Analyst](https://i.imgur.com/KNCDCav.png)
![Diagrama de arquitectura Azure de Movie Analyst](https://i.imgur.com/QkuIl4i.png)
![Diagrama de arquitectura Azure de Movie Analyst](https://i.imgur.com/ERgCd7r.png)
![Diagrama de arquitectura Azure de Movie Analyst](https://i.imgur.com/avfszB6.png)

*(Nota: Actualizar enlace del diagrama cuando se exporte la versión con iconografía oficial de Microsoft Azure).*

---

## 🔄 Comparación: Lo que Había Antes vs. Lo que Hay Después

### 1. Lo que había antes (Diagramas de referencia previos / despliegues iniciales en AWS)

- **Ventajas:**
  - Ilustran conceptos clave de red cloud como `VNet/VPC (10.0.0.0/16)`, subredes públicas y privadas, enrutamiento, uso de **Load Balancer** / DNS y separación conceptual entre front-end, back-end y base de datos.
  - Sirven como punto de partida visual para entender el aislamiento por subredes y la evolución por capas.
- **Desventajas:**
  - Dependían de configuraciones o restricciones de cuenta externa (SCPs o riesgos de facturación por IPs/balanceadores) y eran diagramas estáticos que no reflejan directamente el stack modernizado actual (**React + TS + Vite + Tailwind + Axios** en UI, esquema **3FN** con `users` y `movie_watch_sources`, ni **Azure Blob Storage** para assets).
  - En ciertos esquemas previos se incluyen servicios administrados costosos 24/7 (como NAT Gateways o Bastion administrado dedicado) que consumen créditos rápidamente.
  - No explicitan la limpieza atómica por **Resource Group** tras las pruebas.

### 2. Lo que hay después (Arquitectura Final en Microsoft Azure para Movie Analyst)

- **Ventajas:**
  - **Automatización completa:** Combina **Terraform (`azurerm`)** para infraestructura declarativa (incluyendo **Resource Group**, **VNet**, **NSG**, **Load Balancer**, VMs y MySQL) y **Bastion Host + Ansible** para configuración y despliegue repetible.
  - **Alineación total con el producto, los datos y la evaluación:** Integra **Azure Load Balancer** como punto de entrada profesional, **Azure Database for MySQL Flexible Server** con el modelo normalizado en **3FN** y **Azure Blob Storage** para pósters, avatares y recursos/archivos.
  - **Cuidado del presupuesto ($100 USD — Azure for Students):** Usa VMs pequeñas (`Standard_B1s` / `Standard_B2ats_v2`), evita **Azure Bastion administrado** y **NAT Gateways** permanentes, y permite borrar todo con `terraform destroy` o `az group delete` sin dejar recursos huérfanos.
  - **Flujo operativo claro:** Garantiza que el backend (`movie-analyst-api`) esté activo y respondiendo antes de que la UI (`movie-analyst-ui`) intente operar contra la API.
- **Desventajas:**
  - Un **Azure Load Balancer (Standard)** y **Azure Database for MySQL** generan consumo por hora mientras existen, por lo que exige disciplina para ejecutar `terraform destroy` al terminar cada sesión de laboratorio.
  - Al mantener un dimensionamiento austero en VMs y MySQL para cuidar los $100 USD, no busca soportar tráfico masivo de producción 24/7 sino validar la arquitectura completa con rigor técnico.

---

## 🧠 Por qué se Tomaron Estas Decisiones de Actualización y sus Beneficios

| Decisión de Actualización | ¿Por qué se tomó? | Beneficios Clave |
| :--- | :--- | :--- |
| **Migrar la infraestructura a Azure for Students** | Contar con $100 USD gratuitos sin tarjeta de crédito ni bloqueos inesperados por políticas externas de cuenta. | Cero riesgo de cobros reales, entorno libre para Terraform/Ansible y aprendizaje práctico en Microsoft Azure. |
| **Incorporar Azure Load Balancer** | Evitar exponer directamente las VMs de aplicación al tráfico crudo de Internet y aplicar balanceo HTTP estándar de Azure. | Punto de entrada único y desacoplado, *health probes* automáticos hacia los servicios y dominio práctico de redes en Azure. |
| **Incorporar Azure Blob Storage para assets / archivos** | Evitar guardar archivos pesados en MySQL o depender de almacenamiento efímero para recursos estáticos. | Separa almacenamiento de objetos de la base relacional, facilita gestionar pósters/avatares/archivos y mantiene la BD limpia y ágil. |
| **Conectar la API a Azure Database for MySQL Flexible Server** | Proteger los datos normalizados en 3FN (`users`, `publications`, `reviewers`, `movies`, `movie_watch_sources`, `reviews`) dentro de la VNet. | Mayor seguridad mediante segmentación por subred/NSG o integración privada, con base de datos administrada y respaldo estructurado. |
| **Gestionar con Terraform + VM Bastion Host + Ansible** | Reemplazar configuraciones manuales propensas a error y evitar el alto costo del servicio Azure Bastion administrado. | Entornos reproducibles, trazables y fáciles de levantar o destruir (`terraform apply` / `terraform destroy`) en cualquier momento. |
| **Exigir que el Backend sirva antes que la UI** | La UI depende de `/api/movies` y de la conexión a BD para mostrar información real y evitar fallos al cargar las vistas. | Menos errores de conexión en pruebas, diagnóstico más rápido si falla alguna capa y validación real de extremo a extremo. |

---

## 🧩 Componentes de la Arquitectura y su Rol

### A. Control de Acceso, Red y Balanceo (`VNet`, `NSG`, `Load Balancer`)

- **Resource Group (`rg-movie-analyst-lab`):** Contenedor lógico donde viven absolutamente todos los recursos del proyecto en una única región de Azure (por ejemplo, `eastus` o `eastus2`), permitiendo auditoría y eliminación completa en un solo paso.
- **Virtual Network (`10.0.0.0/16`):** Aísla los recursos de red del proyecto en una única región de Azure para minimizar latencia entre cómputo y base de datos.
- **Azure Load Balancer (Standard) + Public IP:**
  - **Propósito:** Recibe el tráfico HTTP entrante desde Internet en la capa pública y lo distribuye hacia el *Backend Pool* correspondiente, ejecutando *Health Probes* periódicos (`/health`).
  - **Seguridad:** Las reglas de **Network Security Group (NSG)** en la subred privada aceptan tráfico web únicamente desde el Load Balancer y la red interna, bloqueando acceso directo desde Internet.
- **Subred Pública (`10.0.1.0/24`):**
  - **Linux VM Bastion Host (`Standard_B1s`):** Punto de entrada administrativo por SSH (restringido a la IP pública del desarrollador en el NSG) desde donde se ejecutan tareas de **Ansible** (*ProxyJump*) y mantenimiento seguro hacia las VMs internas.
- **Subred Privada (`10.0.2.0/24`):**
  - **Linux VM App Host (UI) & Linux VM API Host (Backend):** Alojan `movie-analyst-ui` y `movie-analyst-api` (Node.js + Express) protegidos detrás del Load Balancer y sin IP pública directa.
- **Subred Delegada de Base de Datos (`10.0.3.0/24`):**
  - **Azure Database for MySQL Flexible Server (`Standard_B1ms`):** Almacena la base de datos relacional normalizada en **3FN** (`users`, `publications`, `reviewers`, `movies`, `movie_watch_sources`, `reviews`). El acceso al puerto `3306` está restringido únicamente a la red virtual interna (Backend API y Bastion para migraciones).

### B. Almacenamiento en Azure Blob Storage y Managed Disks

- **Azure Storage Account (`Standard_LRS`) + Blob Container:**
  - **Propósito:** Guardar recursos estáticos/multimedia (pósters de películas, avatares de publicaciones o críticos, archivos asociados a fuentes de visualización/administración) y/o artefactos de despliegue, evitando saturar la base de datos con archivos pesados.
  - **Buena práctica:** Mantener acceso privado por defecto en el contenedor (`private`) y gestionar acceso controlado mediante SAS tokens o políticas definidas por la aplicación.
- **Azure Managed Disk (`StandardSSD_LRS` pequeño, 16–32 GB):**
  - **Propósito:** Volumen de almacenamiento en bloque adjunto para persistencia de logs/datos de aplicación y validación técnica de montaje mediante Ansible.

### C. Automatización: Terraform + Ansible + Jenkins (bajo demanda)

- **Terraform (`azurerm`):** Crea y destruye de forma declarativa el Resource Group, VNet, subredes, NSGs, **Azure Load Balancer**, Linux VMs, Managed Disk, Storage Account (Blob) y Azure Database for MySQL.
- **Ansible:** Configura paquetes del sistema operativo, formatea/monta el disco administrado, despliega la aplicación (`movie-analyst-api` y `movie-analyst-ui`), inyecta variables de entorno y verifica el estado de los servicios vía Bastion Host.
- **Jenkins (`epam-jenkins-ci`):** Se mantiene detenido en reposo en el entorno local (`docker-compose.yml`) y se levanta bajo demanda para ejecutar validaciones/pipelines sin consumir recursos de forma continua.

---

## 🔄 Secuencia Operativa: Backend Primero, Luego UI

Para evitar fallos en la interfaz al intentar cargar datos:

1. **Verificar Azure Database for MySQL:** Confirmar que el servidor flexible está en estado `Ready`, accesible desde la VNet y con el esquema 3FN inicializado.
2. **Arrancar y validar el Backend (`movie-analyst-api`):** Levantar el servicio Node.js/Express con las variables de conexión a MySQL y Blob Storage, y comprobar su respuesta (`GET /api/movies` y `/health` detrás del Load Balancer) antes de dar por válida la disponibilidad del sistema.
3. **Arrancar y validar la UI (`movie-analyst-ui`):** Iniciar o servir la aplicación React/TypeScript (en local con `pnpm dev --host 0.0.0.0` o `server.host: true` en el puerto `5173`, o desplegada en `app-host`) apuntando al endpoint del backend y verificando la renderización de películas, reseñas y enlaces de visualización.

---

## 💰 Estrategia Detallada de Ahorro de Costos ($100 USD — Azure for Students)

Con **$100 USD en créditos estudiantiles**, cada decisión de infraestructura equilibra aprendizaje real con control del gasto:

| Medida de Ahorro | Qué evita | Impacto en el proyecto |
| :--- | :--- | :--- |
| **Un solo Load Balancer encendido solo durante pruebas + `terraform destroy`** | El SKU Standard de Load Balancer cobra por hora (~$0.025 USD/hora) + reglas mientras existe. | Usado por horas en laboratorios cuesta centavos, y al destruirlo con `terraform destroy` el costo vuelve a `$0`. |
| **VM Bastion ligera en lugar de Azure Bastion administrado** | El servicio administrado Azure Bastion cuesta más de ~$140 USD/mes (agotaría el crédito). | Una VM `Standard_B1s` apagada/destruida tras cada sesión cuesta céntimos y cumple exactamente la función de *Jump Host* para Ansible. |
| **Sin NAT Gateway permanente** | Un NAT Gateway en Azure cobra ~$0.045 USD/hora + datos procesados aunque no haya tráfico. | Reduce drásticamente el gasto fijo durante laboratorios y pruebas. |
| **MySQL Flexible Server Burstable (`Standard_B1ms`) Single-Zone** | Evita costos elevados de instancias de propósito general o alta disponibilidad redundante innecesaria en pruebas. | Mantiene el gasto en un rango muy bajo mientras se valida el modelo 3FN completo. |
| **VMs pequeñas (`Standard_B1s` / `Standard_B2ats_v2`) y discos `StandardSSD_LRS` pequeños** | Sobredimensionar CPU/RAM o discos Premium SSD que no se requieren en pruebas. | Suficiente para API Node.js, UI y tareas de Ansible en entornos de práctica. |
| **Alertas de presupuesto en Azure Cost Management** | Enterarse tarde de un consumo mayor al esperado. | Permite monitorear los $100 USD desde el portal educativo de Azure y destruir el Resource Group a tiempo. |

---

## ✅ Checklist Rápido de Verificación

- [ ] Variables de entorno (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `AZURE_STORAGE_ACCOUNT`, `AZURE_STORAGE_CONTAINER`, `PORT`) configuradas sin secretos hardcodeados en Git.
- [ ] **Azure Load Balancer** configurado con *Backend Pool* y *Health Probes* saludables hacia los servicios.
- [ ] Acceso a **Azure Database for MySQL** restringido únicamente a la red privada interna (Backend API y Bastion), nunca abierto a Internet.
- [ ] Esquema 3FN aplicado y verificado en MySQL.
- [ ] Backend (`movie-analyst-api`) arriba y respondiendo antes de validar la UI (`movie-analyst-ui`).
- [ ] `terraform destroy` (o `az group delete`) ejecutado al cerrar la jornada de pruebas en Azure para cuidar los $100 USD estudiantiles.

---

## 🌟 Frase Estelar

> *"Arquitecturar con criterio no es llenar la nube de recursos, sino construir exactamente lo necesario con orden, seguridad y conciencia de costo para que cada crédito y cada línea de código cuenten."*