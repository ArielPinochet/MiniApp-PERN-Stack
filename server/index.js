import { readFile } from 'node:fs/promises'
import pg from 'pg'
import { createApp } from './app.js'

const { DATABASE_URL, PORT = 3000 } = process.env
if (!DATABASE_URL) throw new Error('Falta configurar DATABASE_URL.')

const db = new pg.Pool({ connectionString: DATABASE_URL })
db.on('error', err => console.error(err.message))
const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8')
await db.query(schema)

const server = createApp(db).listen(Number(PORT), () => {
  console.log(`API disponible en http://localhost:${PORT}/api/posts`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(() => db.end()))
}
