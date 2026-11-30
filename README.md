# 🎬 Movie Analyst — Cloud & DevOps Modernization

> **Infraestructura como Código (IaC), Automatización de Configuración y Modernización Full-Stack sobre AWS con optimización.**

Este repositorio contiene la implementación integral del proyecto **Cloud & DevOps Fundamentals**, abordado con un enfoque práctico y profesional: automatización de infraestructura en AWS con **Terraform**, aprovisionamiento y configuración mediante **Bastion Host + Ansible**, entorno containerizado con **DevContainer** y modernización del stack de la aplicación **Movie Analyst** (`UI`, `API`, **Amazon RDS MySQL**, **Amazon S3** y volumen **Amazon EBS `gp3`** pequeño y destruible).

---

## 🎯 Objetivos del Proyecto

1. **Infraestructura Reproducible y Económica en AWS:** Definir y desplegar los recursos de red, cómputo, almacenamiento (EBS/S3) y base de datos (RDS) de forma declarativa con **Terraform**, priorizando el ahorro de costos.
2. **Automatización con Bastion Host y Ansible:** Configurar las instancias y desplegar los servicios de forma repetible y controlada utilizando un Bastion Host y playbooks/roles de **Ansible**.
3. **Modernización Full-Stack con Orden Operativo:** Evolucionar la interfaz web (`movie-analyst-ui`) con React + TypeScript + Tailwind CSS + Axios y estabilizar el backend (`movie-analyst-api`) en Node.js + Express conectado a MySQL, garantizando que el backend sirva y responda antes de habilitar/validar el consumo de la UI.
4. **Entorno de Desarrollo Estandarizado:** Contar con un entorno de trabajo consistente en **Debian 12 Bookworm** mediante **DevContainer**, evitando diferencias entre máquinas y manteniendo el equipo ligero.
5. **Documentación Modular:** Mantener este `README.md` como visión general y delegar especificaciones profundas (arquitectura detallada en AWS, esquema ER 3FN, módulos IaC, inventarios/playbooks y decisiones de diseño) a archivos Markdown dedicados.

---

## 💰 Prioridad de Costos y Cuidado de Créditos ($200 USD)

Mientras se activa la cuenta de estudiante y se administran los **$200 USD en créditos de AWS**, la **eficiencia financiera es un requisito arquitectónico de primer orden**:

- **Instancias y BD dimensionadas al mínimo viable:** Usar tipos de instancia pequeños/elegibles (`t3.micro` / `t4g.micro` según disponibilidad y región, y RDS de tamaño austero sin multi-AZ innecesario en entornos de prueba).
- **Almacenamiento de bloque EBS austero (`gp3` pequeño):** Incluir un volumen **Amazon EBS `gp3`** de tamaño mínimo (ej. **10–20 GB**, sin IOPS/throughput extra ni snapshots acumulados) para cumplir con la verificación de almacenamiento en bloque y eliminarlo al finalizar mediante `terraform destroy`.
- **Evitar recursos fijos costosos 24/7:** Minimizar o evitar NAT Gateways permanentes o balanceadores redundantes si no son estrictamente necesarios para las pruebas actuales, ya que generan cobros por hora incluso sin tráfico.
- **Almacenamiento controlado en S3 y RDS:** Definir políticas de ciclo de vida/limpieza en S3, tamaños de disco moderados en RDS y evitar subir archivos pesados innecesarios.
- **Destrucción al terminar sesiones de trabajo:** Ejecutar `terraform destroy` cuando finalices las pruebas o laboratorios (eliminando instancias, RDS y volúmenes EBS asociados), y levantar la infraestructura con `terraform apply` solo cuando estés trabajando activamente en ella.
- **Monitoreo de facturación:** Revisar periódicamente **AWS Billing and Cost Management** y configurar alertas de presupuesto (por ejemplo, avisos tempranos antes de consumir una fracción relevante de los $200 USD).

---

## 🛠️ Stack Tecnológico

| Capa / Dominio | Tecnología | Propósito en el Proyecto |
| :--- | :--- | :--- |
| **Cloud Provider** | **AWS** (`VPC`, `EC2`, `EBS`, `RDS`, `S3`, `IAM`, `Security Groups`) | Red aislada, Bastion Host, cómputo para API/UI, almacenamiento en bloque (`gp3`), base de datos MySQL gestionada y almacenamiento de objetos/assets. |
| **IaC** | **Terraform** | Definición, aprovisionamiento y destrucción declarativa de la infraestructura en AWS (incluyendo volúmenes EBS). |
| **Configuration Management** | **Ansible** + `ansible-lint` | Automatización de configuración de SO, montaje de almacenamiento, instalación de runtimes/servicios y despliegue desde el Bastion Host. |
| **CI/CD (Bajo Demanda)** | **Jenkins** (`jenkins/jenkins:lts-jdk21`) | Servicio opcional en `docker-compose.yml` para encender solo cuando se requiera ejecutar pipelines. |
| **Frontend (UI)** | **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Axios** | Interfaz web modernizada bajo patrón CVVM, consumiendo `/api/movies` y mostrando recursos/enlaces del catálogo. |
| **Backend (API)** | **Node.js (LTS)**, **Express**, **MySQL** | Servicio API REST con acceso a base de datos normalizada en 3FN, validaciones y soporte a autenticación/roles. |
| **Base de Datos** | **MySQL (Amazon RDS)** | Almacenamiento relacional normalizado en 3FN (`users`, `publications`, `reviewers`, `movies`, `movie_watch_sources`, `reviews`). |
| **Almacenamiento de Objetos y Bloque** | **Amazon S3** + **Amazon EBS (`gp3`)** | S3 para assets/imágenes (pósters, avatares) o artefactos; EBS (`gp3` pequeño, 10–20 GB) para almacenamiento persistente de instancia/logs y verificación técnica. |
| **Entorno DevOps** | **Docker**, **Docker Compose**, **VS Code DevContainers** | Contenedor base en Debian 12 Bookworm con herramientas de desarrollo, IaC, automatización y CLI de AWS. |
| **Control de Versiones** | **Git** & **GitHub** (`master` base / `main` desarrollo) | Gestión de versiones, ramas de trabajo y publicación de cambios. |

---

## 🔄 Orden Operativo: Backend Primero, Luego UI

Para que la aplicación funcione de extremo a extremo sin pantallas vacías ni errores de conexión:

1. **Base de datos lista:** Asegurar que MySQL (local en desarrollo o **Amazon RDS** en AWS) esté arriba, con el esquema 3FN aplicado y los datos iniciales/seeds cargados.
2. **Backend (`movie-analyst-api`) en ejecución primero:** Iniciar el servicio Node.js/Express, verificar conexión a la base de datos y comprobar que sus endpoints (como `GET /api/movies` y salud del servicio) respondan correctamente.
3. **Frontend (`movie-analyst-ui`) conectado al Backend:** Arrancar Vite (`pnpm dev`, con `server.host: true` en el DevContainer) o servir el build apuntando a la URL del backend y validar que los datos fluyan desde la API hacia la interfaz.

---

## 🎨 Diseño UI/UX & Referencia Visual

La interfaz del cliente web (`movie-analyst-ui`) se está modernizando utilizando **React**, **TypeScript**, **Vite**, **Tailwind CSS** y **Axios**, tomando como referencia esta plantilla de la comunidad de Figma:

- **Template de Diseño:** [Movie & Series Website — Figma Community](https://www.figma.com/community/file/1345709891812866081/movie-series-website?q_id=a3f3cc6e-2506-415c-bedf-a8070616d99e)

---

## 🐳 Entorno de Desarrollo Containerizado

El repositorio cuenta con `.devcontainer/` y `docker-compose.yml` configurados sobre **Debian 12 Bookworm** con usuario `vscode`, cachés persistentes, medidas de seguridad (`cap_drop: [ALL]`, `no-new-privileges:true`) y sin Docker-in-Docker:

- **`cloud-tools` (`epam-cloud-tools-dev`):** Incluye **Node.js LTS**, `pnpm`, **Terraform**, **Ansible**, `ansible-lint`, **AWS CLI v2**, **Git**, **OpenSSH** y `jq`, con reenvío de puertos configurado (incluyendo `5173` para la UI y `3030` para la API).
- **`jenkins` (`epam-jenkins-ci`):** Configurado como servicio independiente en `docker-compose.yml` con volumen persistente (`jenkins-home`) para encenderlo o detenerlo bajo demanda sin saturar recursos en reposo.

### Ejecución según el IDE o Entorno

1. **Preparación previa (cualquier IDE o terminal):**
   Asegúrate de tener **Docker / Docker Compose** activos y situarte en la rama `main`:
   ```bash
   git checkout main
   ```

2. **Si usas Visual Studio Code:**
   - Abre la carpeta del proyecto en **VS Code** (con la extensión *Dev Containers* instalada).
   - Abre la paleta de comandos (`Ctrl+Shift+P` o `F1`) y selecciona **Dev Containers: Reopen in Container**.

3. **Si usas otro IDE (por ejemplo, JetBrains IDEs u otro editor):**
   - **Con soporte de Dev Containers en el IDE:** Abre el proyecto y utiliza la opción equivalente para levantar o conectarte al entorno definido en `.devcontainer/devcontainer.json` y `docker-compose.yml`.
   - **Sin soporte nativo de Dev Containers (flujo agnóstico de IDE vía terminal/Docker Compose):**
     1. Desde una terminal en la raíz del repositorio (fuera del contenedor), construye y levanta el servicio `cloud-tools`:
        ```bash
        docker compose up -d --build cloud-tools
        ```
     2. Entra a una shell interactiva dentro del contenedor como usuario `vscode`:
        ```bash
        docker compose exec -u vscode cloud-tools bash
        ```
     3. Edita el código desde tu IDE favorito en el host (ya que el repositorio está montado en `/workspaces/devops-rampup-epam-cloud-tools-project`) y ejecuta los comandos de infraestructura, automatización y Node.js dentro de esa sesión del contenedor.
     4. Para detener el contenedor al terminar:
        ```bash
        docker compose stop cloud-tools
        ```

4. **Verificación de herramientas dentro del contenedor:**
   ```bash
   node -v && pnpm -v && terraform version && ansible --version && ansible-lint --version && aws --version
   ```

---

## 📂 Estructura del Proyecto

```text
devops-rampup-epam-cloud-tools-project/
├── .devcontainer/
│   ├── Dockerfile              # Imagen base Debian Bookworm + herramientas Cloud/DevOps
│   └── devcontainer.json       # Configuración de VS Code, puertos y extensiones del entorno
├── docker-compose.yml          # Definición de servicios (cloud-tools y jenkins bajo demanda)
├── movie-analyst-api/          # Servicio backend (Node.js + Express + MySQL)
├── movie-analyst-ui/           # Cliente web modernizado (React + TypeScript + Vite + Tailwind + Axios)
├── movie-analyst-db/           # Documentación del modelo ER (3FN) y scripts de base de datos
├── aws-architecture.md         # Arquitectura detallada en AWS, diagrama, flujos y control de costos
└── README.md                   # Visión general del proyecto y referencias principales
```

---

## 🌿 Estrategia de Ramas

- **`master`:** Rama base de referencia del repositorio bifurcado.
- **`main`:** Rama principal de desarrollo donde integramos los avances del entorno, la infraestructura, la automatización y la aplicación.

---

## 🌟 Frase Estelar

> *"La verdadera ingeniería DevOps no consiste solo en hacer que el código funcione una vez, sino en diseñar sistemas resilientes, reproducibles y automatizados que puedan reconstruirse con confianza —y sin gastar de más— en cualquier momento."*