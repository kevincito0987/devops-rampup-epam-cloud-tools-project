# ☁️ Arquitectura Final en AWS — Movie Analyst

Documento técnico detallado de la arquitectura objetivo en **AWS** para **Movie Analyst**, integrando **Terraform (IaC)**, **Bastion Host + Ansible**, **Amazon RDS (MySQL)** en esquema **3FN**, **Amazon S3** para activos/archivos, **Amazon EBS (`gp3`)** de tamaño pequeño para almacenamiento en bloque de instancia, y el flujo operativo **Backend (`movie-analyst-api`) -> Frontend (`movie-analyst-ui`)**, bajo una política estricta de **ahorro de costos**.

## 🎯 ¿Por qué de Esta Arquitectura?

Esta arquitectura nace de la necesidad de pasar de esquemas de referencia estáticos o configuraciones manuales a un entorno **reproducible, seguro, mantenible y económicamente viable** para **Movie Analyst**:

- **Reproducibilidad y control:** Definir la infraestructura con **Terraform** y la configuración de hosts/servicios con **Ansible** evita depender de cambios manuales difíciles de repetir o auditar.
- **Integridad de datos y escalabilidad funcional:** Conectar la API a **Amazon RDS (MySQL)** con el modelo normalizado en **3FN**, delegar archivos/assets a **Amazon S3** y contar con un volumen **Amazon EBS (`gp3`)** pequeño para almacenamiento de instancia cubre tanto las necesidades reales de la app como las verificaciones técnicas de infraestructura en nube.
- **Estabilidad operativa de punta a punta:** Asegurar que el backend (`movie-analyst-api`) sirva y responda antes de validar el consumo de la UI (`movie-analyst-ui`) evita errores de red o vistas vacías.
- **Cuidado del presupuesto:** Con **$200 USD en créditos** mientras se activa la cuenta de estudiante, cada componente está dimensionado al mínimo viable y pensado para destruirse con `terraform destroy` al terminar las pruebas.

## 📊 Diagrama de Arquitectura Final

![Diagrama de arquitectura AWS de Movie Analyst](https://i.imgur.com/PbQVURn.png)

## 🔄 Comparación: Lo que Había Antes vs. Lo que Hay Después

### 1. Lo que había antes (Diagramas de referencia previos / setups iniciales)

- **Ventajas:**
  - Ilustran conceptos clave de red en AWS como `VPC (10.0.0.0/16)`, subredes públicas y privadas, `Internet Gateway`, tablas de rutas, balanceo/DNS en esquemas más amplios y separación conceptual entre front-end, back-end y base de datos.
  - Sirven como punto de partida visual para entender el aislamiento por subredes y la evolución desde una sola zona hacia múltiples zonas.
- **Desventajas:**
  - Son diagramas estáticos de referencia que no reflejan directamente el stack modernizado actual (**React + TS + Vite + Tailwind + Axios** en UI, esquema **3FN** con `users` y `movie_watch_sources`, **Amazon S3** para assets ni almacenamiento en bloque **EBS `gp3`** gestionado por IaC).
  - En ciertos esquemas previos se mezclan componentes o etiquetas (por ejemplo, diferentes motores/enfoques o elementos más pesados como NAT Gateways fijos / multi-AZ / balanceadores) que, si se levantan sin filtro en un laboratorio, pueden encarecer el uso de créditos o complejizar innecesariamente el arranque.
  - No explicitan el orden operativo de arranque (**Backend antes que UI**) ni el ciclo de vida de costos bajo presupuesto limitado.

### 2. Lo que hay después (Arquitectura Final en AWS para Movie Analyst)

- **Ventajas:**
  - **Automatización completa:** Combina **Terraform** para infraestructura declarativa (incluyendo el volumen EBS) y **Bastion Host + Ansible** para montaje, configuración y despliegue repetible.
  - **Alineación total con el producto, los datos y la evaluación:** Integra **Amazon RDS (MySQL)** con el modelo normalizado en **3FN**, **Amazon S3** para pósters, avatares y recursos/archivos, y un volumen **Amazon EBS (`gp3` pequeño)** adjunto para almacenamiento en bloque y verificación técnica.
  - **Cuidado del presupuesto ($200 USD):** Prioriza dimensionamiento austero (`gp3` de 10–20 GB, instancias `micro`), evita costos fijos innecesarios en etapas de prueba y promueve `terraform destroy` al cerrar sesiones.
  - **Flujo operativo claro:** Garantiza que el backend (`movie-analyst-api`) esté activo y respondiendo antes de que la UI (`movie-analyst-ui`) intente operar contra la API.
- **Desventajas:**
  - Al priorizar ahorro de costos en un entorno de prueba/ramp-up (por ejemplo, evitar redundancia multi-AZ activa continua o NAT Gateway permanente si no es estrictamente necesario), no ofrece el mismo nivel de alta disponibilidad automática de un entorno de producción con mayor presupuesto.
  - Exige disciplina operativa: recordar que **un volumen EBS sigue generando cobro aunque la instancia EC2 esté detenida (`stopped`)**, por lo que debe eliminarse con `terraform destroy` cuando no se esté probando.

## 🧠 Por qué se Tomaron Estas Decisiones de Actualización y sus Beneficios

| Decisión de Actualización                                   | ¿Por qué se tomó?                                                                                                                                                 | Beneficios Clave                                                                                                                          |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Incorporar Amazon S3 para assets / archivos**             | Evitar guardar archivos pesados en MySQL o depender de almacenamiento efímero para recursos estáticos.                                                            | Separa almacenamiento de objetos de la base relacional, facilita gestionar pósters/avatares/archivos y mantiene la BD limpia y ágil.      |
| **Incluir un volumen Amazon EBS (`gp3` pequeño, 10–20 GB)** | Cumplir con la verificación de almacenamiento en bloque persistente en AWS y practicar su aprovisionamiento/montaje con Terraform + Ansible sin disparar costos.  | Bajo costo (\~$0.80–$1.60 USD/mes prorrateado), rendimiento base sólido (`3,000 IOPS`) y eliminación limpia mediante `terraform destroy`. |
| **Conectar la API a Amazon RDS (MySQL) en subred privada**  | Proteger los datos normalizados en 3FN (`users`, `publications`, `reviewers`, `movies`, `movie_watch_sources`, `reviews`) evitando exposición directa a Internet. | Mayor seguridad mediante segmentación de red y Security Groups, con base de datos administrada y respaldo estructurado.                   |
| **Gestionar con Terraform + Bastion Host + Ansible**        | Reemplazar configuraciones manuales propensas a error y centralizar el acceso administrativo de forma controlada.                                                 | Entornos reproducibles, trazables y fáciles de levantar o destruir (`terraform apply` / `terraform destroy`) en cualquier momento.        |
| **Exigir que el Backend sirva antes que la UI**             | La UI depende de `/api/movies` y de la conexión a BD para mostrar información real y evitar fallos al cargar las vistas.                                          | Menos errores de conexión en pruebas, diagnóstico más rápido si falla alguna capa y validación real de extremo a extremo.                 |
| **Optimizar costos para los $200 USD de créditos**          | La cuenta está en transición/activación con un saldo limitado de créditos; gastar de más frenaría las pruebas antes de terminar.                                  | Mayor duración de los créditos durante todo el ramp-up y conciencia real de FinOps / eficiencia en la nube.                               |

## 🧩 Componentes de la Arquitectura y su Rol

### A. Control de Acceso, Red y Cómputo

- **VPC (`10.0.0.0/16`):** Aísla los recursos de red del proyecto en una única región de AWS para minimizar latencia entre cómputo y base de datos y evitar transferencias de datos inter-región.
- **Internet Gateway (IGW):** Permite el acceso saliente/entrante controlado de la subred pública hacia Internet.
- **Subred Pública (`10.0.1.0/24`):**
  - **EC2 Bastion Host:** Punto de entrada administrativo por SSH (restringido por IP de origen en el Security Group) desde donde se ejecutan tareas de **Ansible** y mantenimiento seguro hacia las instancias internas.
  - **EC2 App Host (UI):** Aloja el frontend modernizado (`movie-analyst-ui`, React + TypeScript + Vite + Tailwind CSS + Axios) y puede actuar como punto de entrada web / reverse proxy hacia el backend.
- **Subred Privada (`10.0.2.0/24`):**
  - **EC2 API Host (Backend):** Ejecuta `movie-analyst-api` (Node.js + Express). Al mantenerse en subred privada (o con exposición estrictamente controlada), no queda expuesta directamente sin filtro a Internet.
  - **Amazon RDS (MySQL):** Almacena la base de datos relacional normalizada en **3FN** (`users`, `publications`, `reviewers`, `movies`, `movie_watch_sources`, `reviews`). Su Security Group acepta tráfico en el puerto `3306` **únicamente** desde el Security Group del Backend (y, si aplica, desde el Bastion para tareas administrativas/migraciones).

### B. Almacenamiento: Amazon S3 + Amazon EBS (`gp3`)

- **Amazon S3 (Almacenamiento de Objetos):**
  - **Propósito:** Guardar recursos estáticos/multimedia (pósters de películas, avatares de publicaciones o críticos, archivos asociados a fuentes de visualización/administración) y/o artefactos de despliegue, evitando saturar la base de datos con archivos pesados.
  - **Buena práctica:** Mantener acceso privado por defecto en el bucket (sin políticas públicas abiertas indiscriminadas) y referenciar URLs de forma controlada según el diseño de la aplicación.
- **Amazon EBS (`gp3` pequeño — 10 a 20 GB, Almacenamiento de Bloque):**
  - **Propósito:** Volumen persistente adjunto a la instancia (`aws_ebs_volume` + `aws_volume_attachment` en Terraform, formateado y montado vía Ansible) para almacenamiento local persistente (logs de aplicación, respaldos temporales o archivos operativos) y validación técnica de bloque en AWS.
  - **Control de costo:** Se elige **`gp3`** (más económico por GB que `gp2` y con 3,000 IOPS incluidos sin cargo extra), tamaño reducido (**10–20 GB**), sin snapshots automáticos acumulados, y se elimina por completo al ejecutar `terraform destroy`.

### C. Automatización: Terraform + Ansible + Jenkins (bajo demanda)

- **Terraform:** Crea y destruye de forma declarativa la VPC, subredes, route tables, Security Groups, instancias EC2, volumen EBS `gp3`, bucket S3 y RDS MySQL.
- **Ansible:** Configura paquetes del sistema operativo, formatea/monta el volumen EBS, despliega la aplicación (`movie-analyst-api` y `movie-analyst-ui`), inyecta variables de entorno y verifica el estado de los servicios.
- **Jenkins (`epam-jenkins-ci`):** Se mantiene detenido en reposo en el entorno local (`docker-compose.yml`) y se levanta bajo demanda para ejecutar validaciones/pipelines sin consumir recursos ni créditos de forma continua.

## 🔄 Secuencia Operativa: Backend Primero, Luego UI

Para evitar fallos en la interfaz al intentar cargar datos:

1. **Verificar RDS MySQL y almacenamiento:** Confirmar que la instancia RDS está en estado `available`, accesible desde la red privada y con el esquema 3FN inicializado, y que el volumen EBS está montado correctamente.
2. **Arrancar y validar el Backend (`movie-analyst-api`):** Levantar el servicio Node.js/Express con las variables de conexión a RDS y S3/entorno, y comprobar su respuesta (por ejemplo, `GET /api/movies`) antes de dar por válida la disponibilidad del sistema.
3. **Arrancar y validar la UI (`movie-analyst-ui`):** Iniciar o servir la aplicación React/TypeScript (en local con `pnpm dev --host 0.0.0.0` o `server.host: true` en el puerto `5173`, o desplegada en el host de UI) apuntando al endpoint del backend y verificando la renderización de películas, reseñas y enlaces de visualización.

## 💰 Estrategia Detallada de Ahorro de Costos ($200 USD de Créditos)

Con **$200 USD en créditos** mientras se activa la cuenta de estudiante, cada decisión de infraestructura debe equilibrar aprendizaje real con control del gasto:

| Medida de Ahorro                                                  | Qué evita                                                                                                      | Impacto en el proyecto                                                                     |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **EBS `gp3` pequeño (10–20 GB) sin IOPS extra ni snapshots**      | Sobrepagar por `gp2`/`io1`, volúmenes grandes o snapshots olvidados (el EBS cobra aunque la EC2 esté apagada). | Cuesta apenas \~$0.80–$1.60 USD/mes prorrateado y desaparece al hacer `terraform destroy`. |
| **Sin NAT Gateway permanente (si no es indispensable)**           | Un NAT Gateway cobra por hora + GB procesados aunque no haya tráfico.                                          | Reduce drásticamente el gasto fijo mensual durante laboratorios y pruebas.                 |
| **Sin Load Balancer / Multi-AZ activo continuo**                  | Duplicar instancias, RDS Multi-AZ o balanceadores eleva el costo por hora.                                     | Mantiene el gasto en un rango muy bajo mientras se valida la arquitectura full-stack.      |
| **Instancias pequeñas (`t3.micro` / `t4g.micro` o equivalentes)** | Sobredimensionar CPU/RAM que no se usa en pruebas.                                                             | Suficiente para API Node.js, UI y tareas de Ansible en entornos de práctica.               |
| **Almacenamiento ajustado en RDS y S3**                           | Discos inflados o acumulación de archivos pesados sin uso.                                                     | Evita cobros innecesarios por GB almacenados.                                              |
| **`terraform destroy` al terminar cada sesión**                   | Dejar EC2, EBS y RDS activos días enteros sin probar.                                                          | Los créditos de $200 USD rinden mucho más durante toda la etapa de ramp-up.                |
| **Alertas de presupuesto en AWS Budgets**                         | Enterarse tarde de un consumo mayor al esperado.                                                               | Permite detener o ajustar recursos a tiempo si el gasto sube.                              |

## ✅ Checklist Rápido de Verificación

- [ ] Variables de entorno (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `S3_BUCKET`, `PORT`) configuradas sin secretos hardcodeados en Git.
- [ ] Volumen **Amazon EBS `gp3`** pequeño (10–20 GB) adjunto y montado correctamente.
- [ ] Security Group de RDS restringido al Security Group de la API (y Bastion si aplica), nunca `0.0.0.0/0`.
- [ ] Esquema 3FN aplicado y verificado en MySQL.
- [ ] Backend (`movie-analyst-api`) arriba y respondiendo antes de validar la UI (`movie-analyst-ui`).
- [ ] `terraform destroy` ejecutado al cerrar la jornada de pruebas en AWS (verificando que no queden volúmenes EBS huérfanos).

## 🌟 Frase Estelar

> *"Arquitecturar con criterio no es llenar la nube de recursos, sino construir exactamente lo necesario con orden, seguridad y conciencia de costo para que cada crédito y cada línea de código cuenten."*