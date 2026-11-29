# 🎬 movie-analyst-api

API REST construida con **Express** y **MySQL** para el ecosistema **Movie Analyst** dentro del proyecto **Cloud & DevOps Fundamentals**. Este servicio gestiona la información de películas, críticos y publicaciones sobre una base de datos relacional (pensada para desplegarse en **AWS RDS MySQL**), manteniendo compatibilidad con el esquema de datos del proyecto y sirviendo documentación interactiva con **Swagger**.

> **Nota sobre el esquema de base de datos:** El diagrama y la referencia visual del esquema relacional se mantienen en la carpeta `docs/` para conservar este `README.md` enfocado en la arquitectura, decisiones técnicas y operación del servicio.

## 🛠️ Tecnologías Utilizadas

* **Runtime & Gestor de Paquetes:** **Node.js (LTS)** con **pnpm** (y ejecución con `pnpm install --frozen-lockfile` en entornos reproducibles/CI).

* **Framework Web:** **Express** para el ruteo HTTP, controladores y manejo centralizado de errores.

* **Base de Datos:** **MySQL** con **`mysql2`** (soporte para *connection pooling*, promesas/async-await y autenticación moderna compatible con MySQL 8 / AWS RDS).

* **Configuración y Seguridad HTTP:** **`dotenv`** para variables de entorno, **`cors`** para controlar orígenes permitidos y **`helmet`** para cabeceras HTTP de seguridad.

* **Documentación de API:** **`swagger-ui-express`** y **`swagger-jsdoc`** para exponer y mantener la especificación OpenAPI/Swagger junto al código.

* **Pruebas y Reportes CI:** **Mocha** como *test runner*, **Supertest** para pruebas HTTP sobre Express y **`mocha-junit-reporter`** para generar reportes XML compatibles con **Jenkins**.

## 🔄 Cambios Realizados y Por Qué

Al reconstruir el backend desde cero para esta etapa del proyecto, se tomaron las siguientes decisiones técnicas respecto al `package.json` heredado:

1. **De `mysql` a `mysql2`:** El paquete `mysql` clásico quedó rezagado frente a los mecanismos de autenticación actuales de MySQL/RDS y al uso fluido de promesas/pools. `mysql2` moderniza la conexión y facilita consultas asíncronas limpias y seguras (consultas parametrizadas).

2. **Retiro de `auth0-api-jwt-rsa-validation` y `express-jwt` (v5):** Mantener dependencias de autenticación específicas (`auth0-api-jwt-rsa-validation` en `0.0.1`) o versiones antiguas de `express-jwt` añade acoplamiento y complejidad innecesaria cuando el enfoque actual prioriza la estabilidad del dominio, la conexión a MySQL/RDS y la automatización DevOps. Si en el futuro se requiere autenticación, se incorporará de forma explícita y actualizada.

3. **Consolidación de pruebas (`mocha` + `supertest` + `mocha-junit-reporter`):** Se conserva **Mocha** para respetar la base de pruebas del proyecto y se integra **`mocha-junit-reporter`** para Jenkins, pero se evita mezclar múltiples librerías de aserción y clientes HTTP redundantes (`chai-http` + `should` + `supertest`) que dificultan mantener un estilo uniforme.

4. **Incorporación de `dotenv`, `cors`, `helmet` y Swagger:**

   * `dotenv` evita credenciales quemadas en el código y permite inyectar configuración de base de datos/entorno de forma limpia.

   * `cors` y `helmet` cubren requisitos básicos de comunicación entre frontend/API y endurecimiento de cabeceras HTTP.

   * `swagger-ui-express` y `swagger-jsdoc` permiten documentar los *endpoints*, parámetros y respuestas esperadas directamente en el proyecto.

5. **Scripts compatibles con Linux/Debian:** Se reemplaza el patrón `SET NODE_ENV=...` (orientado a consola de Windows) por variables de entorno estándar de shell (`NODE_ENV=...`) para que funcionen sin fricción en el DevContainer (Debian 12 Bookworm) y en instancias Linux en AWS.

## 🏗️ Arquitectura MVC

El backend se organiza bajo el patrón **Modelo–Vista–Controlador (MVC)** adaptado a una API REST (donde la "vista" corresponde a las respuestas JSON estructuradas y a la documentación Swagger):

```
movie-analyst-api/
├── config/          # Configuración de conexión a MySQL (pool), variables y Swagger
├── routes/          # Definición de rutas HTTP y mapeo hacia controladores
├── controllers/     # Lógica de solicitud/respuesta HTTP, validación y códigos de estado
├── models/          # Acceso a datos y consultas SQL contra MySQL/RDS
├── middlewares/     # Middlewares transversales (manejo de errores, validaciones, etc.)
├── docs/            # Documentación técnica complementaria y esquema de base de datos
├── test/            # Pruebas unitarias y de integración con Mocha y Supertest
├── index.js         # Punto de entrada de la aplicación y arranque del servidor Express
└── package.json     # Dependencias y scripts gestionados con pnpm

```

* **Modelos (`models/`):** Encapsulan las consultas SQL y el acceso a MySQL mediante el *pool* de `mysql2`, aislando la base de datos del resto de la aplicación.

* **Controladores (`controllers/`):** Reciben `req` y `res`, invocan a los modelos, manejan casos de no encontrado/error y devuelven respuestas consistentes.

* **Rutas (`routes/`):** Conectan los verbos y rutas HTTP con los métodos del controlador correspondiente y alojarán las anotaciones OpenAPI para Swagger.

* **Configuración y Middlewares (`config/`, `middlewares/`):** Centralizan la conexión a la base de datos, la configuración de Swagger y el tratamiento uniforme de errores.

## ⚖️ Comparativa: Enfoque Anterior vs. Enfoque Actual

### 📜 Enfoque Anterior (Base Heredada)

* **Ventajas:**

  * Contaba con una estructura mínima funcional de partida y una base de pruebas inicial con Mocha.

  * Incluía la idea de reportes orientados a CI/Jenkins desde el `package.json`.

* **Desventajas:**

  * Dependencias antiguas (`express` 4.15, `mysql` 2.14, `mocha` 3.3, `express-jwt` 5.3) y helper `0.0.1` de Auth0.

  * Mezcla de herramientas de prueba (`chai`, `chai-http`, `should`, `supertest`) que genera redundancia y estilos dispares.

  * Comando `start` con sintaxis de Windows (`SET ...`) que falla en entornos Linux.

  * Ausencia de documentación interactiva de endpoints (Swagger) y separación explícita en carpetas MVC.

### 🚀 Enfoque Actual (Reconstrucción Guiada)

* **Ventajas:**

  * Organización clara por responsabilidades (**MVC**) que facilita leer, probar, depurar y escalar cada capa.

  * Driver `mysql2` preparado para conexiones modernas y configuración mediante variables de entorno (`dotenv`) listas para AWS RDS.

  * Documentación viva con **Swagger** y reportes estandarizados **JUnit** (`mocha-junit-reporter`) listos para pipelines de Jenkins.

  * Gestión de dependencias con **pnpm** y scripts compatibles con Linux/Debian y AWS.

* **Desventajas:**

  * Requiere escribir desde cero los módulos, rutas, controladores, modelos y pruebas iniciales al haber partido de una carpeta limpia.

  * Demanda disciplina para mantener sincronizadas las anotaciones de Swagger, las consultas SQL y las pruebas a medida que crece la API.

## 🛡️ Cierre

> *"En lugar de salirnos de las reglas, lo que hicimos fue hacerlas más fuertes: ordenamos la arquitectura, limpiamos lo innecesario y dejamos una base más clara, segura y preparada para crecer."*