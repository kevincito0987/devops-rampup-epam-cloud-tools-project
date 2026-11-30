# 🗄️ Modelo Entidad-Relación (3FN) — Movie Analyst

Documentación técnica del modelo de datos relacional normalizado en **Tercera Forma Normal (3FN)** para **Movie Analyst**. Este diseño corrige las redundancias y dependencias transitivas del esquema inicial (`publications`, `reviewers` y `movies`), incorpora autenticación y roles (`users`), permite registrar URLs de origen/fuentes de verificación con tipo `TEXT` para soportar enlaces extensos y habilita que el administrador provea enlaces a sitios de visualización o fuentes de video para cada película.

## 🧠 Explicación Concreta y Detallada del Modelo ER (3FN)

Para cumplir con **3FN**, cada tabla representa una única entidad o relación bien definida y cada atributo no clave depende exclusivamente de la clave primaria (`id`) de su tabla, eliminando datos repetidos o derivables:

1. **Identificadores y claves:** Cada entidad usa un identificador entero (`INTEGER`) como clave primaria (`id`), evitando usar nombres o títulos de texto como claves primarias o foráneas repetidas.

2. **Tipo `TEXT` en URLs:** Todos los campos destinados a URLs (`website_url`, `avatar_url`, `poster_url`, `watch_url` y `review_url`) se definen como `TEXT` para evitar límites cortos de `VARCHAR` cuando las URLs incluyen rutas largas, tokens o parámetros de consulta.

3. **Eliminación de redundancia entre película, crítico y publicación:** En el esquema anterior, `movies` repetía `publication` aunque ya apuntaba a `reviewer` (que a su vez pertenece a una publicación). En este diseño, `reviews` vincula una película (`movie_id`) con un crítico (`reviewer_id`), y la publicación se obtiene a través de `reviewers.publication_id`.

4. **Trazabilidad de autoría y administración (`users`):** Las entidades gestionadas o creadas por usuarios/administradores (`publications`, `movies`, `movie_watch_sources`, `reviews`) referencian a `users.id` mediante campos de auditoría (`created_by`), separando el login y los roles (`admin`, `analyst`, `user`) de los críticos editoriales (`reviewers`).

5. **Fuentes de origen y enlaces para ver películas:**

   * Las publicaciones tienen su URL base (`website_url`) y las reseñas tienen su URL específica de origen/verificación (`review_url`).

   * Las películas separan su ficha principal (`movies`) de los sitios o fuentes de video donde se pueden ver (`movie_watch_sources`), permitiendo uno o varios enlaces (por ejemplo, plataforma de streaming o URL de video) provistos por el administrador.

## 📊 Documentación Completa de Tablas, Campos y Relaciones

### 1. Tabla `users`

* **Nombre:** `users`

* **Descripción:** Almacena las cuentas de usuario del sistema, sus credenciales cifradas y su rol operativo para autenticación, autorización y auditoría.

* **Uso en el sistema:** Permite el inicio de sesión (`login`), control de permisos (por ejemplo, restringir la creación/gestión de fuentes de reproducción a un `admin` o la publicación de análisis a `analyst`/`admin`) y el registro de quién creó cada recurso.

#### Campos de `users`

| Campo | Tipo de dato | Descripción | 
| ----- | ----- | ----- | 
| `id` | `INTEGER` (PK) | Identificador único del usuario en el sistema. | 
| `email` | `VARCHAR(255)` (UNIQUE, NOT NULL) | Correo electrónico utilizado para autenticación y notificaciones. | 
| `password_hash` | `VARCHAR(255)` (NOT NULL) | Hash seguro de la contraseña (nunca se almacena en texto plano). | 
| `display_name` | `VARCHAR(120)` (NOT NULL) | Nombre visible del usuario en la interfaz. | 
| `role` | `VARCHAR(32)` (NOT NULL) | Rol del usuario dentro de la aplicación (`admin`, `analyst`, `user`). | 
| `is_active` | `BOOLEAN` (NOT NULL) | Indica si la cuenta está habilitada para iniciar sesión o operar. | 
| `created_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de creación del registro. | 
| `updated_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de la última actualización del registro. | 

#### Relaciones de `users`

* `Uno a Muchos (1:N): users -- Crean / Administran --> publications`

  * **Ejemplo:** El usuario administrador `Kevin` (`users.id = 1`, `role = 'admin'`) crea y administra la publicación `CineRadar` (`publications.id = 10`).

  * **Campos que conllevan la relación:** `users.id` (PK) ──▶ `publications.created_by` (FK).

* `Uno a Muchos (1:N): users -- Pueden Proveen --> movie_watch_sources`

  * **Ejemplo:** El administrador `Kevin` (`users.id = 1`) provee el enlace oficial donde ver `Dune: Part Two` (`movie_watch_sources.id = 500`).

  * **Campos que conllevan la relación:** `users.id` (PK) ──▶ `movie_watch_sources.created_by` (FK).

* `Uno a Muchos (1:N): users -- Pueden ver / Administrar --> movies`

  * **Ejemplo:** El usuario `Kevin` (`users.id = 1`) registra y administra la película `Dune: Part Two` (`movies.id = 100`) en el catálogo.

  * **Campos que conllevan la relación:** `users.id` (PK) ──▶ `movies.created_by` (FK).

* `Uno a Muchos (1:N): users -- Pueden Registrar --> reviews`

  * **Ejemplo:** El usuario `Kevin` (`users.id = 1`, `role = 'admin'`) registra en el sistema una reseña de `CineRadar` sobre `Dune: Part Two` (`reviews.id = 900`).

  * **Campos que conllevan la relación:** `users.id` (PK) ──▶ `reviews.created_by` (FK).

### 2. Tabla `publications`

* **Nombre:** `publications`

* **Descripción:** Representa los medios, revistas, portales o fuentes editoriales de donde provienen las críticas o análisis cinematográficos.

* **Uso en el sistema:** Permite identificar el medio de origen, mostrar su identidad visual (`avatar_url`) y consultar su sitio web oficial (`website_url`) para verificar la procedencia del medio.

#### Campos de `publications`

| Campo | Tipo de dato | Descripción | 
| ----- | ----- | ----- | 
| `id` | `INTEGER` (PK) | Identificador único de la publicación. | 
| `name` | `VARCHAR(250)` (UNIQUE, NOT NULL) | Nombre oficial de la publicación o medio. | 
| `website_url` | `TEXT` (NULL) | URL del sitio web principal o fuente de origen de la publicación. | 
| `avatar_url` | `TEXT` (NULL) | URL o ruta del logotipo/avatar de la publicación. | 
| `created_by` | `INTEGER` (FK -> `users.id`, NULL) | Usuario que dio de alta o administra la publicación en el sistema. | 
| `created_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de creación del registro. | 
| `updated_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de la última actualización del registro. | 

#### Relaciones de `publications`

* `Muchos a Uno (N:1): publications -- Crean / Administran --> users`

  * **Ejemplo:** La publicación `CineRadar` (`publications.id = 10`) es administrada en el sistema por el usuario `Kevin` (`users.id = 1`).

  * **Campos que conllevan la relación:** `publications.created_by` (FK) ──▶ `users.id` (PK).

* `Uno a Muchos (1:N): publications -- Pueden Emplear o Agrupar --> reviewers`

  * **Ejemplo:** La publicación `CineRadar` (`publications.id = 10`) agrupa o emplea a la crítica `Elena Rojas` (`reviewers.id = 25`).

  * **Campos que conllevan la relación:** `publications.id` (PK) ──▶ `reviewers.publication_id` (FK).

### 3. Tabla `reviewers`

* **Nombre:** `reviewers`

* **Descripción:** Representa a los críticos, analistas o autores editoriales vinculados a una publicación específica.

* **Uso en el sistema:** Asocia cada reseña o calificación con un crítico concreto y su medio (`publication_id`), evitando duplicar el avatar del medio en cada registro y manteniendo la normalización en 3FN.

#### Campos de `reviewers`

| Campo | Tipo de dato | Descripción | 
| ----- | ----- | ----- | 
| `id` | `INTEGER` (PK) | Identificador único del crítico o revisor. | 
| `publication_id` | `INTEGER` (FK -> `publications.id`, NOT NULL) | Publicación a la que pertenece el crítico. | 
| `name` | `VARCHAR(255)` (NOT NULL) | Nombre del crítico o analista. | 
| `avatar_url` | `TEXT` (NULL) | URL o ruta de la fotografía/avatar del crítico. | 
| `created_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de creación del registro. | 
| `updated_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de la última actualización del registro. | 

#### Relaciones de `reviewers`

* `Muchos a Uno (N:1): reviewers -- Pueden Emplear o Agrupar --> publications`

  * **Ejemplo:** La crítica `Elena Rojas` (`reviewers.id = 25`) está agrupada o asociada a la publicación `CineRadar` (`publications.id = 10`).

  * **Campos que conllevan la relación:** `reviewers.publication_id` (FK) ──▶ `publications.id` (PK).

* `Uno a Muchos (1:N): reviewers -- Pueden Emitir --> reviews`

  * **Ejemplo:** La crítica `Elena Rojas` (`reviewers.id = 25`) emite la reseña `reviews.id = 900` sobre `Dune: Part Two` (`movies.id = 100`).

  * **Campos que conllevan la relación:** `reviewers.id` (PK) ──▶ `reviews.reviewer_id` (FK).

### 4. Tabla `movies`

* **Nombre:** `movies`

* **Descripción:** Almacena la información principal de cada película registrada en el catálogo de **Movie Analyst**.

* **Uso en el sistema:** Sirve como entidad central del catálogo y de la API `/api/movies` para listar, buscar, filtrar y mostrar la ficha de cada película, delegando las reseñas/puntajes a `reviews` y las opciones de visualización a `movie_watch_sources`.

#### Campos de `movies`

| Campo | Tipo de dato | Descripción | 
| ----- | ----- | ----- | 
| `id` | `INTEGER` (PK) | Identificador único de la película. | 
| `title` | `VARCHAR(250)` (NOT NULL) | Título de la película. | 
| `release_year` | `SMALLINT` (NOT NULL) | Año de estreno de la película. | 
| `synopsis` | `TEXT` (NULL) | Sinopsis o descripción general de la película. | 
| `poster_url` | `TEXT` (NULL) | URL o ruta del póster o imagen promocional de la película. | 
| `created_by` | `INTEGER` (FK -> `users.id`, NULL) | Usuario o administrador que registró la película en el sistema. | 
| `created_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de creación del registro. | 
| `updated_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de la última actualización del registro. | 

#### Relaciones de `movies`

* `Muchos a Uno (N:1): movies -- Pueden ver / Administrar --> users`

  * **Ejemplo:** La película `Dune: Part Two` (`movies.id = 100`) es administrada por el usuario `Kevin` (`users.id = 1`).

  * **Campos que conllevan la relación:** `movies.created_by` (FK) ──▶ `users.id` (PK).

* `Uno a Muchos (1:N): movies -- Puede Tener Asociadas --> movie_watch_sources`

  * **Ejemplo:** La película `Dune: Part Two` (`movies.id = 100`) tiene asociada la fuente `movie_watch_sources.id = 500` para verla.

  * **Campos que conllevan la relación:** `movies.id` (PK) ──▶ `movie_watch_sources.movie_id` (FK).

* `Uno a Muchos (1:N): movies -- Puede Recibir --> reviews`

  * **Ejemplo:** La película `Dune: Part Two` (`movies.id = 100`) recibe la reseña `reviews.id = 900` de `Elena Rojas`.

  * **Campos que conllevan la relación:** `movies.id` (PK) ──▶ `reviews.movie_id` (FK).

### 5. Tabla `movie_watch_sources`

* **Nombre:** `movie_watch_sources`

* **Descripción:** Almacena los enlaces, plataformas/sitios web o fuentes de video provistas por el administrador para ver una película.

* **Uso en el sistema:** Permite que el administrador indique dónde ver la película (ya sea un sitio web/plataforma o una URL de video/tráiler) y que la UI muestre las opciones disponibles sin contaminar la tabla `movies` ni repetir columnas cuando hay múltiples enlaces.

#### Campos de `movie_watch_sources`

| Campo | Tipo de dato | Descripción | 
| ----- | ----- | ----- | 
| `id` | `INTEGER` (PK) | Identificador único de la fuente de visualización. | 
| `movie_id` | `INTEGER` (FK -> `movies.id`, NOT NULL) | Película a la que pertenece la fuente o enlace. | 
| `source_type` | `VARCHAR(32)` (NOT NULL) | Tipo de recurso (`streaming_site`, `video_url`, `trailer`, etc.). | 
| `provider_name` | `VARCHAR(150)` (NOT NULL) | Nombre del sitio web, plataforma o reproductor de origen. | 
| `watch_url` | `TEXT` (NOT NULL) | URL del sitio donde se puede ver o del video provisto por el administrador. | 
| `created_by` | `INTEGER` (FK -> `users.id`, NULL) | Administrador o usuario que cargó el enlace o fuente. | 
| `created_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de creación del registro. | 
| `updated_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de la última actualización del registro. | 

#### Relaciones de `movie_watch_sources`

* `Muchos a Uno (N:1): movie_watch_sources -- Puede Tener Asociadas --> movies`

  * **Ejemplo:** El enlace `movie_watch_sources.id = 500` (`provider_name = 'CineStream Oficial'`, `source_type = 'streaming_site'`) está asociado a `Dune: Part Two` (`movies.id = 100`).

  * **Campos que conllevan la relación:** `movie_watch_sources.movie_id` (FK) ──▶ `movies.id` (PK).

* `Muchos a Uno (N:1): movie_watch_sources -- Pueden Proveen --> users`

  * **Ejemplo:** La fuente `movie_watch_sources.id = 500` fue provista por el administrador `Kevin` (`users.id = 1`).

  * **Campos que conllevan la relación:** `movie_watch_sources.created_by` (FK) ──▶ `users.id` (PK).

### 6. Tabla `reviews`

* **Nombre:** `reviews`

* **Descripción:** Representa la reseña o evaluación de una película (`movies`) realizada por un crítico (`reviewers`), incluyendo su puntuación y la URL específica del artículo o fuente de donde proviene.

* **Uso en el sistema:** Permite calcular puntuaciones o métricas en los ViewModels/API, mostrar la reseña asociada a un crítico y su publicación (vía `reviewer_id`), y enlazar directamente a la URL exacta (`review_url`) donde se publicó la crítica.

#### Campos de `reviews`

| Campo | Tipo de dato | Descripción | 
| ----- | ----- | ----- | 
| `id` | `INTEGER` (PK) | Identificador único de la reseña. | 
| `movie_id` | `INTEGER` (FK -> `movies.id`, NOT NULL) | Película reseñada. | 
| `reviewer_id` | `INTEGER` (FK -> `reviewers.id`, NOT NULL) | Crítico o revisor que emite la reseña. | 
| `score` | `INTEGER` (NOT NULL) | Puntuación o calificación asignada a la película en la reseña. | 
| `review_url` | `TEXT` (NULL) | URL exacta del artículo, crítica o fuente de verificación de la reseña. | 
| `comment` | `TEXT` (NULL) | Resumen, extracto o comentario de la reseña. | 
| `created_by` | `INTEGER` (FK -> `users.id`, NULL) | Usuario que registró la reseña en el sistema. | 
| `created_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de creación del registro. | 
| `updated_at` | `TIMESTAMP` (NOT NULL) | Fecha y hora de la última actualización del registro. | 

#### Relaciones de `reviews`

* `Muchos a Uno (N:1): reviews -- Puede Recibir --> movies`

  * **Ejemplo:** La reseña `reviews.id = 900` (`score = 92`) es recibida por la película `Dune: Part Two` (`movies.id = 100`).

  * **Campos que conllevan la relación:** `reviews.movie_id` (FK) ──▶ `movies.id` (PK).

* `Muchos a Uno (N:1): reviews -- Pueden Emitir --> reviewers`

  * **Ejemplo:** La reseña `reviews.id = 900` fue emitida por la crítica `Elena Rojas` (`reviewers.id = 25`).

  * **Campos que conllevan la relación:** `reviews.reviewer_id` (FK) ──▶ `reviewers.id` (PK).

* `Muchos a Uno (N:1): reviews -- Pueden Registrar --> users`

  * **Ejemplo:** La reseña `reviews.id = 900` fue registrada en el sistema por el usuario `Kevin` (`users.id = 1`).

  * **Campos que conllevan la relación:** `reviews.created_by` (FK) ──▶ `users.id` (PK).