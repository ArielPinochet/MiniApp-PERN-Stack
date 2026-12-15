# MiniApp PERN Stack

Aplicación de publicaciones para el challenge de TCIT. Usa React y Redux en el cliente, Express en Node.js y PostgreSQL para la persistencia.

## Ejecutar en local

1. Instala Node.js 24 y Docker con Compose. Si ya tienes PostgreSQL, puedes crear una base vacía y apuntar `DATABASE_URL` a ella.
2. Copia `.env.example` a `.env` (`Copy-Item .env.example .env` en PowerShell o `cp .env.example .env` en Bash).
3. Ejecuta `npm ci` y, si usas Docker, `docker compose up -d --wait`.
4. Ejecuta `npm run api` y `npm run dev` en terminales separadas. Express aplica el esquema al iniciar y Vite redirige `/api` al puerto configurado en `.env`.
5. Abre [http://localhost:5173](http://localhost:5173).

## API

| Método y ruta | Respuesta exitosa |
| --- | --- |
| `GET /api/posts` | `200` con todos los posts, del más reciente al más antiguo. |
| `POST /api/posts` | `201` con el post creado. Recibe `name` y `description`. |
| `DELETE /api/posts/:id` | `200` con el post eliminado. |

Cada post contiene `id`, `name` y `description`. La API devuelve `400` para datos inválidos y `404` al eliminar un post inexistente. El nombre y la descripción se recortan y deben contener texto.

La carga inicial sucede una vez al iniciar la vista. El filtro busca por nombre en Redux sin distinguir mayúsculas. Después de crear o eliminar, el cliente actualiza Redux con el objeto devuelto por la API. Al recargar se vuelve a leer PostgreSQL.

## Verificación

Ejecuta `npm run build` para verificar la compilación. Para probar el flujo completo, inicia solo PostgreSQL, instala Chromium con `npx playwright install chromium` y ejecuta `npm test`. Playwright inicia la API y Vite y limpia el post que crea en la prueba. Se recomienda una base local de pruebas.
