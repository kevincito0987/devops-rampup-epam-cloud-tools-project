# 🎬 Movie Analyst UI — Frontend Architecture & Documentation

Aplicación frontend modernizada de **Movie Analyst**, migrada desde una arquitectura heredada renderizada en servidor (Express + EJS) hacia una base modular en **React + TypeScript + Vite** con **Tailwind CSS** y **Axios**, diseñada para consumir los endpoints de películas (`/api/movies`) y escalar de forma limpia y mantenible.

---

## 🔄 Comparativo: Antes vs. Ahora

### 1. Lo que había antes (Legacy Express + EJS / plantilla inicial sin modularizar)
* **Ventajas:**
  * Renderizado inicial directo desde el servidor con menor configuración de herramientas frontend.
  * Menos capas intermedias para vistas simples o prototipos rápidos.
* **Desventajas:**
  * Alto acoplamiento entre las plantillas HTML, los datos y la lógica de presentación.
  * Navegación más rígida (recargas completas y menor interactividad dinámica en cliente).
  * Difícil de escalar y tipar con seguridad a medida que crecen los filtros, estados y vistas del catálogo de películas.

### 2. Lo que hay ahora (React + TypeScript + Vite + Tailwind CSS + Axios)
* **Ventajas:**
  * Tipado estricto con TypeScript en modelos de dominio (`Movie`), servicios HTTP y componentes.
  * Desarrollo ágil con HMR (*Hot Module Replacement*) en Vite, estilos utilitarios con Tailwind CSS y comunicación estructurada con la API mediante Axios (`/api/movies`).
  * Separación clara de responsabilidades bajo el patrón **CVVM** (*Containers, ViewModels y Views*), facilitando mantenimiento, pruebas y evolución.
* **Desventajas:**
  * Mayor cantidad de archivos, convenciones y configuración inicial (bundler, TypeScript, PostCSS/Tailwind y reenvío de puertos en DevContainer).
  * Requiere disciplina de equipo para mantener los ViewModels puros y evitar mezclar lógica de red o filtrado dentro de los componentes visuales.

---

## 🎯 Por qué del cambio y cómo impacta a quienes siguen

### ¿Por qué se realizó el cambio?
Se migró para profesionalizar la interfaz de **Movie Analyst**, pasar de una estructura acoplada a una arquitectura frontend moderna, tipada y desacoplada, lista para integrarse limpiamente con `/api/movies` y crecer hacia nuevas vistas y análisis cinematográficos sin tener que reescribir la aplicación en cada iteración.

### ¿Cómo afecta a quienes continúan con el proyecto?
* **Incorporación más rápida y ordenada:** Los nuevos desarrolladores encuentran una estructura predecible (`containers`, `viewmodels`, `components`, `services`, `types`) en lugar de lógica dispersa en vistas.
* **Cambios más seguros y aislados:** Si cambia el contrato JSON de `/api/movies` o se agregan nuevos filtros y ordenamientos, el ajuste se concentra en `services` y `viewmodels` sin romper los componentes visuales.
* **Convenciones y entorno a respetar:** Quienes continúen deberán mantener el tipado de TypeScript, el flujo unidireccional de datos y los puertos configurados en el DevContainer (`5173` para la UI con `host: true` y `3030` para la API).

---

## 🏗️ Patrones de Arquitectura e Ingeniería Aplicados

Para evitar una estructura monolítica y desorganizada en React, este proyecto se rige por los siguientes principios:

### 1. Patrón CVVM (Container, View, ViewModel)
* **Containers (`src/containers/`):** Actúan como orquestadores de datos y ciclo de vida por pantalla. Consumen los servicios de red (`Axios`), gestionan estados de carga/error y parámetros de navegación, y entregan datos listos a las vistas.
* **ViewModels (`src/viewmodels/`):** Custom hooks o funciones puras que encapsulan la lógica de negocio, filtrado, búsqueda y ordenamiento de películas, aislando a las vistas de la estructura original del JSON de la API.
* **Views (`src/components/`):** Componentes visuales puros y reutilizables. No conocen de dónde vienen los datos; solo reciben información formateada vía `props` y renderizan interfaces responsivas con Tailwind CSS.

### 2. Separación Estricta de Estado (State Separation)
* **Server / API State:** Datos de películas obtenidos desde `/api/movies` mediante Axios, con manejo explícito de `loading`, `error` y resultados vacíos.
* **URL / Filter State:** Búsquedas, filtros y criterios de ordenamiento sincronizados con parámetros de consulta cuando aplica, facilitando navegación predecible.
* **Local UI State:** Estados efímeros de interfaz (modales, selectores, animaciones o controles locales) encapsulados dentro de cada componente.

---

## ⚙️ Flujo Unidireccional de Datos (Ejemplo: Catálogo de Películas)

```text
[Page: MoviesPage] ──> [MovieListContainer]
                              │
                              ├── (Solicita películas vía Axios service: /api/movies)
                              ├── (Envía datos crudos y filtros al ViewModel)
                              │
                       [ViewModel] (Aplica filtros, búsqueda y ordenamiento de forma pura)
                              │
                              └── (Retorna: { movies, totalCount, isLoading, error })
                              │
                       [MovieGrid / MovieCard] (Renderiza la UI con Tailwind CSS sin lógica interna)
```

---

## 🛠️ Stack Tecnológico

* **Runtime & Build:** React + TypeScript + Vite
* **Estilos:** Tailwind CSS (configurado con PostCSS)
* **Cliente HTTP:** Axios (consumo de `/api/movies`)
* **Gestor de Paquetes:** `pnpm`
* **Entorno de Desarrollo:** Docker + Docker Compose + DevContainers (Debian 12)

---

## 📂 Estructura del Proyecto

```text
movie-analyst-ui/
├── .devcontainer/           # Configuración del entorno de desarrollo en contenedor
├── public/                  # Recursos estáticos públicos (favicon, íconos, etc.)
├── src/
│   ├── assets/              # Recursos multimedia e imágenes importadas en módulos
│   ├── components/          # Componentes visuales puros y reutilizables (cards, grids, loaders, empty states)
│   ├── containers/          # Orquestadores de datos y ciclo de vida por pantalla
│   ├── hooks/               # Custom hooks utilitarios (ej. useDebounce, estado compartido)
│   ├── pages/               # Puntos de composición de páginas / vistas principales
│   ├── services/            # Cliente Axios y servicios de consumo de la API (/api/movies)
│   ├── types/               # Interfaces y tipos estricto de TypeScript del dominio
│   ├── utils/               # Funciones auxiliares puras independientes de React
│   ├── viewmodels/          # Lógica pura de transformación, filtrado y ordenamiento para la UI
│   ├── App.tsx              # Componente raíz de la aplicación
│   ├── App.css              # Estilos complementarios de App
│   ├── index.css            # Punto de entrada de estilos y directiva @import "tailwindcss";
│   └── main.tsx             # Punto de entrada de React + Vite y montaje en #root
├── index.html               # Plantilla HTML5 base
├── package.json             # Scripts y dependencias del proyecto
├── pnpm-lock.yaml           # Bloqueo estricto de versiones de paquetes
├── postcss.config.mjs       # Pipeline de procesamiento CSS para Tailwind
├── tsconfig.json            # Configuración maestra del compilador de TypeScript
└── vite.config.ts           # Configuración del bundler y servidor de desarrollo de Vite
```

---

## ✨ Características y Enfoque de Implementación

* **Integración Desacoplada con `/api/movies`:** Capa de servicios con Axios y contratos tipados en TypeScript.
* **Búsqueda y Filtrado Escalables:** Lógica separada en ViewModels para mantener componentes limpios y fáciles de probar.
* **Experiencia de Usuario Cuidada:** Soporte para indicadores de carga (*skeletons* / *loaders*), *empty states* cuando no hay coincidencias y diseño responsivo con Tailwind CSS.

> *"La buena arquitectura no se mide por qué tan compleja parece hoy, sino por qué tan claro y seguro es seguir construyendo sobre ella mañana."*