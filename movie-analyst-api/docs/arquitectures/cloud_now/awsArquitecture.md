# ☁️ Arquitectura Final en AWS — Movie Analyst

Documento técnico detallado de la arquitectura objetivo en **AWS** para **Movie Analyst**, integrando **Terraform (IaC)**, **Bastion Host + Ansible**, **Amazon ELB (Application Load Balancer)** para distribución de tráfico HTTP/HTTPS, **Amazon RDS (MySQL)** en esquema **3FN**, **Amazon S3** para activos/archivos, y el flujo operativo **Backend (`movie-analyst-api`) -> Frontend (`movie-analyst-ui`)**, bajo una política estricta de **ahorro de costos ($200 USD de créditos)**.

---

## 🎯 ¿Por qué de Esta Arquitectura?

Esta arquitectura nace de la necesidad de pasar de esquemas de referencia estáticos o configuraciones manuales a un entorno **reproducible, seguro, mantenible y económicamente viable** para **Movie Analyst**:

- **Reproducibilidad y control:** Definir la infraestructura con **Terraform** y la configuración de hosts/servicios con **Ansible** evita depender de cambios manuales difíciles de repetir o auditar.
- **Entrada controlada y alta disponibilidad conceptual con ELB:** Incorporar **Amazon ELB (Application Load Balancer)** permite desacoplar el punto de entrada público de las instancias internas, gestionar enrutamiento HTTP/HTTPS hacia la UI y/o API, y aplicar mejores prácticas reales de arquitectura cloud.
- **Integridad de datos y escalabilidad funcional:** Conectar la API a **Amazon RDS (MySQL)** con el modelo normalizado en **3FN** y delegar archivos/assets a **Amazon S3** separa los datos relacionales de los recursos multimedia o artefactos.
- **Estabilidad operativa de punta a punta:** Asegurar que el backend (`movie-analyst-api`) sirva y responda antes de validar el consumo de la UI (`movie-analyst-ui`) evita errores de red o vistas vacías.
- **Cuidado del presupuesto:** Con **\$200 USD en créditos** mientras se activa la cuenta de estudiante, cada componente está dimensionado al mínimo viable y pensado para destruirse con `terraform destroy` al terminar las pruebas.

---

## 📊 Diagrama de Arquitectura Final

![Diagrama de arquitectura AWS de Movie Analyst](https://i.imgur.com/gvzcQI3.png)

---

## 🔄 Comparación: Lo que Había Antes vs. Lo que Hay Después

### 1. Lo que había antes (Diagramas de referencia previos / setups iniciales)

- **Ventajas:**
  - Ilustran conceptos clave de red en AWS como `VPC (10.0.0.0/16)`, subredes públicas y privadas, `Internet Gateway`, tablas de rutas, uso de **Elastic Load Balancer (ELB)** / DNS en esquemas más amplios y separación conceptual entre front-end, back-end y base de datos.
  - Sirven como punto de partida visual para entender el aislamiento por subredes y la evolución desde una sola zona hacia múltiples zonas.
- **Desventajas:**
  - Son diagramas estáticos de referencia que no reflejan directamente el stack modernizado actual (**React + TS + Vite + Tailwind + Axios** en UI, esquema **3FN** con `users` y `movie_watch_sources`, ni **Amazon S3** para assets).
  - En ciertos esquemas previos se mezclan componentes o elementos pesados (como NAT Gateways fijos 24/7 o múltiples instancias duplicadas sin control de ciclo de vida) que, si se dejan activos sin filtro en un laboratorio, consumen rápido los créditos.
  - No explicitan el orden operativo de arranque (**Backend antes que UI**) ni la destrucción automatizada de recursos tras las pruebas.

### 2. Lo que hay después (Arquitectura Final en AWS para Movie Analyst)

- **Ventajas:**
  - **Automatización completa:** Combina **Terraform** para infraestructura declarativa (incluyendo el **ELB/ALB**, Target Groups y Security Groups) y **Bastion Host + Ansible** para configuración y despliegue repetible.
  - **Alineación total con el producto, los datos y la evaluación:** Integra **Amazon ELB** como punto de entrada profesional, **Amazon RDS (MySQL)** con el modelo normalizado en **3FN** y **Amazon S3** para pósters, avatares y recursos/archivos.
  - **Cuidado del presupuesto (\$200 USD):** Usa instancias pequeñas (`t3.micro` / `t4g.micro`), evita NAT Gateways permanentes innecesarios y promueve `terraform destroy` al cerrar sesiones para que el ELB y las instancias cobren solo por las horas de práctica.
  - **Flujo operativo claro:** Garantiza que el backend (`movie-analyst-api`) esté activo y respondiendo antes de que la UI (`movie-analyst-ui`) intente operar contra la API.
- **Desventajas:**
  - Un **ELB/ALB** genera cobro por hora mientras existe (a diferencia de una IP directa de EC2), por lo que exige disciplina para ejecutar `terraform destroy` al terminar cada sesión de laboratorio.
  - Al mantener un dimensionamiento austero en instancias y RDS para cuidar los \$200 USD, no busca soportar tráfico masivo de producción 24/7 sino validar la arquitectura completa con rigor técnico.

---

## 🧠 Por qué se Tomaron Estas Decisiones de Actualización y sus Beneficios

| Decisión de Actualización | ¿Por qué se tomó? | Beneficios Clave |
| :--- | :--- | :--- |
| **Incorporar Amazon ELB (Application Load Balancer)** | Evitar exponer directamente las instancias de aplicación al tráfico crudo de Internet y aplicar balanceo/enrutamiento HTTP estándar de AWS. | Punto de entrada único y desacoplado, *health checks* automáticos hacia los servicios y dominio práctico de un componente clave en Cloud. |
| **Incorporar Amazon S3 para assets / archivos** | Evitar guardar archivos pesados en MySQL o depender de almacenamiento efímero para recursos estáticos. | Separa almacenamiento de objetos de la base relacional, facilita gestionar pósters/avatares/archivos y mantiene la BD limpia y ágil. |
| **Conectar la API a Amazon RDS (MySQL) en subred privada** | Proteger los datos normalizados en 3FN (`users`, `publications`, `reviewers`, `movies`, `movie_watch_sources`, `reviews`) evitando exposición directa a Internet. | Mayor seguridad mediante segmentación de red y Security Groups, con base de datos administrada y respaldo estructurado. |
| **Gestionar con Terraform + Bastion Host + Ansible** | Reemplazar configuraciones manuales propensas a error y centralizar el acceso administrativo de forma controlada. | Entornos reproducibles, trazables y fáciles de levantar o destruir (`terraform apply` / `terraform destroy`) en cualquier momento. |
| **Exigir que el Backend sirva antes que la UI** | La UI depende de `/api/movies` y de la conexión a BD para mostrar información real y evitar fallos al cargar las vistas. | Menos errores de conexión en pruebas, diagnóstico más rápido si falla alguna capa y validación real de extremo a extremo. |
| **Optimizar costos para los \$200 USD de créditos** | La cuenta está en transición/activación con un saldo limitado de créditos; gastar de más frenaría las pruebas antes de terminar. | Mayor duración de los créditos durante todo el ramp-up y conciencia real de FinOps / eficiencia en la nube. |

---

## 🧩 Componentes de la Arquitectura y su Rol

### A. Control de Acceso, Red y Balanceo (ELB)

- **VPC (`10.0.0.0/16`):** Aísla los recursos de red del proyecto en una única región de AWS para minimizar latencia entre cómputo y base de datos y evitar transferencias de datos inter-región.
- **Internet Gateway (IGW):** Permite la comunicación controlada entre Internet y la capa pública de la VPC.
- **Amazon ELB (Application Load Balancer — ALB):**
  - **Propósito:** Recibe el tráfico HTTP/HTTPS entrante desde Internet en la capa pública y lo distribuye hacia los *Target Groups* correspondientes (Frontend UI y/o Backend API según reglas de rutas `/api/*`), ejecutando *health checks* periódicos.
  - **Seguridad:** Su Security Group acepta tráfico web (`80`/`443`) desde Internet, mientras que los Security Groups de las instancias internas solo aceptan tráfico proveniente del Security Group del ELB.
- **Subred Pública (`10.0.1.0/24` — y subred pública adicional en segunda AZ para el ALB):**
  - **EC2 Bastion Host:** Punto de entrada administrativo por SSH (restringido por IP de origen en el Security Group) desde donde se ejecutan tareas de **Ansible** y mantenimiento seguro hacia las instancias internas.
  - **Nota AWS sobre ALB:** Amazon Application Load Balancer requiere al menos dos subredes en distintas Availability Zones (`AZ 1` y `AZ 2`) para su definición en AWS, lo cual se declara limpiamente en Terraform sin necesidad de duplicar todas las cargas de trabajo si se busca ahorrar costos.
- **Subred Privada (`10.0.2.0/24`):**
  - **EC2 App Host (UI) & EC2 API Host (Backend):** Alojan `movie-analyst-ui` y `movie-analyst-api` (Node.js + Express) protegidos detrás del ELB y sin exposición directa innecesaria a Internet.
  - **Amazon RDS (MySQL):** Almacena la base de datos relacional normalizada en **3FN** (`users`, `publications`, `reviewers`, `movies`, `movie_watch_sources`, `reviews`). Su Security Group acepta tráfico en el puerto `3306` **únicamente** desde el Security Group del Backend (y, si aplica, desde el Bastion para tareas administrativas/migraciones).

### B. Almacenamiento en Amazon S3

- **Amazon S3 (Almacenamiento de Objetos):**
  - **Propósito:** Guardar recursos estáticos/multimedia (pósters de películas, avatares de publicaciones o críticos, archivos asociados a fuentes de visualización/administración) y/o artefactos de despliegue, evitando saturar la base de datos con archivos pesados.
  - **Buena práctica:** Mantener acceso privado por defecto en el bucket (sin políticas públicas abiertas indiscriminadas) y referenciar URLs de forma controlada según el diseño de la aplicación.

### C. Automatización: Terraform + Ansible + Jenkins (bajo demanda)

- **Terraform:** Crea y destruye de forma declarativa la VPC, subredes (incluyendo las requeridas por el ALB), route tables, Security Groups, **Amazon ELB (ALB)**, instancias EC2, bucket S3 y RDS MySQL.
- **Ansible:** Configura paquetes del sistema operativo, despliega la aplicación (`movie-analyst-api` y `movie-analyst-ui`), inyecta variables de entorno y verifica el estado de los servicios.
- **Jenkins (`epam-jenkins-ci`):** Se mantiene detenido en reposo en el entorno local (`docker-compose.yml`) y se levanta bajo demanda para ejecutar validaciones/pipelines sin consumir recursos ni créditos de forma continua.

---

## 🔄 Secuencia Operativa: Backend Primero, Luego UI

Para evitar fallos en la interfaz al intentar cargar datos:

1. **Verificar RDS MySQL:** Confirmar que la instancia RDS está en estado `available`, accesible desde la red privada y con el esquema 3FN inicializado.
2. **Arrancar y validar el Backend (`movie-analyst-api`):** Levantar el servicio Node.js/Express con las variables de conexión a RDS y S3/entorno, y comprobar su respuesta (por ejemplo, `GET /api/movies` y el *health check* hacia el ELB) antes de dar por válida la disponibilidad del sistema.
3. **Arrancar y validar la UI (`movie-analyst-ui`):** Iniciar o servir la aplicación React/TypeScript (en local con `pnpm dev --host 0.0.0.0` o `server.host: true` en el puerto `5173`, o desplegada detrás del ELB) apuntando al endpoint del backend y verificando la renderización de películas, reseñas y enlaces de visualización.

---

## 💰 Estrategia Detallada de Ahorro de Costos (\$200 USD de Créditos)

Con **\$200 USD en créditos** mientras se activa la cuenta de estudiante, cada decisión de infraestructura debe equilibrar aprendizaje real con control del gasto:

| Medida de Ahorro | Qué evita | Impacto en el proyecto |
| :--- | :--- | :--- |
| **Un solo ELB (ALB) encendido solo durante pruebas + `terraform destroy`** | Un ALB cobra por hora (~$0.0225 USD/hora) + LCU mientras existe, aunque las EC2 estén apagadas. | Usado por horas en laboratorios cuesta centavos, y al destruirlo con `terraform destroy` el costo vuelve a `$0`. |
| **Sin NAT Gateway permanente (si no es indispensable)** | Un NAT Gateway cobra por hora + GB procesados aunque no haya tráfico. | Reduce drásticamente el gasto fijo durante laboratorios y pruebas. |
| **Sin RDS Multi-AZ activo continuo ni instancias grandes** | Duplicar RDS o usar instancias medianas/grandes eleva el costo por hora. | Mantiene el gasto en un rango muy bajo mientras se valida la arquitectura full-stack. |
| **Instancias pequeñas (`t3.micro` / `t4g.micro` o equivalentes)** | Sobredimensionar CPU/RAM que no se usa en pruebas. | Suficiente para API Node.js, UI y tareas de Ansible en entornos de práctica. |
| **Almacenamiento ajustado en RDS y S3** | Discos inflados o acumulación de archivos pesados sin uso. | Evita cobros innecesarios por GB almacenados. |
| **Alertas de presupuesto en AWS Budgets** | Enterarse tarde de un consumo mayor al esperado. | Permite detener o destruir recursos a tiempo si el gasto sube. |

---

## ✅ Checklist Rápido de Verificación

- [ ] Variables de entorno (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `S3_BUCKET`, `PORT`) configuradas sin secretos hardcodeados en Git.
- [ ] **Amazon ELB (ALB)** configurado con *Target Groups* y *Health Checks* saludables hacia los servicios.
- [ ] Security Group de RDS restringido al Security Group de la API (y Bastion si aplica), nunca `0.0.0.0/0`.
- [ ] Esquema 3FN aplicado y verificado en MySQL.
- [ ] Backend (`movie-analyst-api`) arriba y respondiendo antes de validar la UI (`movie-analyst-ui`).
- [ ] `terraform destroy` ejecutado al cerrar la jornada de pruebas en AWS (eliminando ELB, EC2 y RDS para cuidar los \$200 USD).

---

## 🌟 Frase Estelar

> *"Arquitecturar con criterio no es llenar la nube de recursos, sino construir exactamente lo necesario con orden, seguridad y conciencia de costo para que cada crédito y cada línea de código cuenten."*