  # MiniApp PERN Stack

Aplicación web para crear, listar, filtrar y eliminar publicaciones. Cada publicación tiene un nombre y una descripción. El filtro busca por nombre sin distinguir mayúsculas y las publicaciones se conservan al recargar la página.

El cliente usa React, Redux y Vite. La API usa Node.js y Express, con PostgreSQL para la persistencia.

## Ejecutar en local

Necesitas Node.js 24 y Docker con Compose. Si ya tienes PostgreSQL en ejecución, puedes usar una base vacía y configurar su conexión en `.env`.

1. Clona el repositorio e instala las dependencias.

   ```sh
   git clone https://github.com/ArielPinochet/MiniApp-PERN-Stack.git
   cd MiniApp-PERN-Stack
   npm ci
   ```

2. Copia `.env.example` a `.env`. Usa `cp .env.example .env` en Bash o `Copy-Item .env.example .env` en PowerShell. Los valores de ejemplo funcionan con el servicio PostgreSQL incluido. Si usas otra instancia, cambia `DATABASE_URL` en `.env`.

3. Si usas Docker, inicia PostgreSQL.

   ```sh
   docker compose up -d --wait
   ```

4. Desde la raíz del proyecto, ejecuta `npm run api` en una terminal y `npm run dev` en otra. La API crea la tabla `posts` al iniciar. Vite reenvía las solicitudes `/api` a Express en el puerto `3000` por defecto.

5. Abre [http://localhost:5173](http://localhost:5173). Para probar el flujo, crea una publicación, búscala por nombre, recarga la página para comprobar que se conservó y elimínala.

## API

La API recibe y devuelve JSON. El puerto predeterminado es `3000`.

| Método y ruta | Entrada | Respuesta exitosa |
| --- | --- | --- |
| `GET /api/posts` | — | `200 OK` con las publicaciones ordenadas por ID descendente. Devuelve `[]` si la lista está vacía. |
| `POST /api/posts` | Objeto JSON con `name` y `description` | `201 Created` con la publicación creada. |
| `DELETE /api/posts/:id` | ID en la ruta, por ejemplo `/api/posts/7` | `200 OK` con la publicación eliminada. |

Cada publicación devuelta contiene `id`, `name` y `description`. La API devuelve `400` para campos vacíos o un ID inválido, y `404` al intentar eliminar una publicación inexistente. Las respuestas de error incluyen el campo `error`.

## Pruebas

Con PostgreSQL en ejecución y los servidores de la aplicación detenidos, ejecuta:

```sh
npx playwright install chromium
npm test
```

Playwright inicia la API y Vite en los puertos `3000` y `4173` por defecto. Usa una base local de pruebas. La suite comprueba la creación, el filtrado, la persistencia al recargar, la eliminación y el manejo de errores. También verifica que el navegador haga una sola solicitud de listado por carga de la página.

Para verificar la compilación del frontend, ejecuta `npm run build`.

## Estructura

- [`src/`](src/) contiene la interfaz React y el estado de Redux.
- [`server/`](server/) contiene la API Express y el esquema de PostgreSQL.
- [`tests/`](tests/) contiene las pruebas automatizadas de Playwright.

Al abrir la aplicación, Redux recibe la lista inicial. El filtro se aplica sobre esa lista en el navegador. Al crear o eliminar una publicación, Redux actualiza el estado con la respuesta de la API.
