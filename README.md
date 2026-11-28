# 🎬 Movie Analyst — Cloud & DevOps Modernization

> **Infraestructura como Código (IaC), Automatización de Configuración y Modernización Full-Stack sobre AWS.**

Este repositorio contiene la implementación integral del proyecto **Cloud & DevOps Fundamentals**, abordado con un enfoque práctico y profesional: automatización de infraestructura en AWS con **Terraform**, aprovisionamiento y configuración mediante **Bastion Host + Ansible**, entorno containerizado con **DevContainer** y modernización del stack de la aplicación **Movie Analyst** (`UI`, `API` y base de datos gestionada en AWS).

---

## 🎯 Objetivos del Proyecto

1. **Infraestructura Reproducible en AWS:** Definir y desplegar los recursos de red, cómputo y base de datos de forma declarativa con **Terraform**.
2. **Automatización con Bastion Host y Ansible:** Configurar las instancias y desplegar los servicios de forma repetible y controlada utilizando un Bastion Host y playbooks/roles de **Ansible**.
3. **Modernización Full-Stack:** Evolucionar la interfaz web con un stack moderno e impulsar la corrección y estabilidad de la API (`movie-analyst-api`) integrada a la base de datos.
4. **Entorno de Desarrollo Estandarizado:** Contar con un entorno de trabajo consistente en **Debian 12 Bookworm** mediante **DevContainer**, evitando diferencias entre máquinas y manteniendo el equipo ligero.
5. **Documentación Modular:** Mantener este `README.md` como visión general y delegar especificaciones profundas (arquitectura detallada, módulos IaC, inventarios/playbooks y decisiones de diseño) a carpetas y documentos Markdown dedicados.

---

## 🛠️ Stack Tecnológico

| Capa / Dominio | Tecnología | Propósito en el Proyecto |
| :--- | :--- | :--- |
| **Cloud Provider** | **AWS** (`VPC`, `EC2`, `RDS`, `IAM`, `Security Groups`) | Recursos de nube, red, instancias, Bastion Host y base de datos gestionada. |
| **IaC** | **Terraform** | Definición y aprovisionamiento declarativo de la infraestructura en AWS. |
| **Configuration Management** | **Ansible** + `ansible-lint` | Automatización de configuración y aprovisionamiento desde el Bastion Host. |
| **CI/CD (Bajo Demanda)** | **Jenkins** (`jenkins/jenkins:lts-jdk21`) | Servicio opcional en `docker-compose.yml` para levantar solo cuando se requiera. |
| **Frontend (UI)** | **React**, **TypeScript**, **Tailwind CSS** | Interfaz web modernizada tomando como base la plantilla visual de Figma. |
| **Backend (API)** | **Node.js (LTS)**, **Express**, **MySQL** | Servicio backend con corrección de errores heredados y conexión a base de datos. |
| **Base de Datos** | **MySQL (AWS RDS)** | Almacenamiento relacional de películas, críticos y reseñas. |
| **Entorno DevOps** | **Docker**, **Docker Compose**, **VS Code DevContainers** | Contenedor base en Debian 12 Bookworm con herramientas de desarrollo y nube. |
| **Control de Versiones** | **Git** & **GitHub** (`master` base / `main` desarrollo) | Gestión de versiones, ramas de trabajo y publicación de cambios. |

---

## 🎨 Diseño UI/UX & Referencia Visual

La interfaz del cliente web (`movie-analyst-ui`) se está modernizando utilizando **React**, **TypeScript** y **Tailwind CSS**, tomando como referencia esta plantilla de la comunidad de Figma:

* **Template de Diseño:** [Movie & Series Website — Figma Community](https://www.figma.com/community/file/1345709891812866081/movie-series-website?q_id=a3f3cc6e-2506-415c-bedf-a8070616d99e)

Los detalles específicos de componentes, pantallas y decisiones visuales se documentarán en su carpeta y archivos Markdown correspondientes conforme avance la implementación.

---

## 🐳 Entorno de Desarrollo Containerizado

El repositorio cuenta con `.devcontainer/` y `docker-compose.yml` configurados sobre **Debian 12 Bookworm** con usuario `vscode`, cachés persistentes, medidas de seguridad (`cap_drop: [ALL]`, `no-new-privileges:true`) y sin Docker-in-Docker:

* **`cloud-tools` (`epam-cloud-tools-dev`):** Incluye **Node.js LTS**, **Terraform**, **Ansible**, **ansible-lint**, **AWS CLI v2**, **Git**, **OpenSSH** y **jq**.
* **`jenkins` (`epam-jenkins-ci`):** Configurado como servicio independiente en `docker-compose.yml` con volumen persistente (`jenkins-home`) para encenderlo o detenerlo bajo demanda sin saturar recursos en reposo.

### Arranque Rápido
1. Asegúrate de trabajar sobre la rama `main`:
   ```bash
   git checkout main
   ```
2. Abre el proyecto en **VS Code** y selecciona **Dev Containers: Reopen in Container**.
3. Verifica las herramientas disponibles en la terminal del contenedor:
   ```bash
   node -v && npm -v && terraform version && ansible --version && ansible-lint --version && aws --version
   ```

---

## 📂 Estructura del Proyecto

```text
devops-rampup-epam-cloud-tools-project/
├── .devcontainer/
│   ├── Dockerfile              # Imagen base Debian Bookworm + herramientas Cloud/DevOps
│   └── devcontainer.json       # Configuración de VS Code y extensiones del entorno
├── docker-compose.yml          # Definición de servicios (cloud-tools y jenkins bajo demanda)
├── movie-analyst-api/          # Código del backend y correcciones sobre la base heredada
├── movie-analyst-ui/           # Cliente web modernizado (React + TypeScript + Tailwind CSS)
└── README.md                   # Visión general del proyecto y referencias principales
```

A medida que avancemos, iremos incorporando las carpetas y archivos `.md` específicos para infraestructura (`Terraform`), automatización (`Ansible` / Bastion Host) y guías operativas.

---

## 🌿 Estrategia de Ramas

* **`master`:** Rama base de referencia del repositorio bifurcado.
* **`main`:** Rama principal de desarrollo donde integramos los avances del entorno, la infraestructura, la automatización y la aplicación.

---

> *"La verdadera ingeniería DevOps no consiste solo en hacer que el código funcione una vez, sino en diseñar sistemas resilientes, reproducibles y automatizados que puedan reconstruirse con confianza en cualquier momento."*