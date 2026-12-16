import express from 'express'

export function createApp(db) {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json())

  app.get('/api/posts', async (_req, res) => {
    //console.log('Received request for posts');
    const { rows } = 
    await db.query('SELECT id, name, description FROM posts WHERE state = true ORDER BY id DESC')
    res.json(rows)
  })

  app.post('/api/posts', async (req, res) => {
    const { name, description } = req.body ?? {}
    
    if (typeof name !== 'string' || !name.trim() ||
        typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({ error: 'Completa el nombre y la descripción.' })
    }
    //console.log('Received post request with name: %s and description: %s', name, description);
    const { rows } = await db.query(
      'INSERT INTO posts (name, description) VALUES ($1, $2) RETURNING id, name, description',
      [name.trim(), description.trim()]
    )
    res.status(201).json(rows[0])
  })

  app.delete('/api/posts/:id', async (req, res) => {
    //console.log('enter in delete route');
    const { id } = req.params
    if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
      return res.status(400).json({ error: 'Identificador inválido.' })
    }
    //console.log('Received delete request for post with id: %s', id);
    const { rows } = await db.query(
      'UPDATE posts SET state = false WHERE id = $1 AND state = true RETURNING id, name, description',
      [Number(id)]
    )
    if (!rows.length) return res.status(404).json({ error: 'La publicación no existe.' })
    res.json(rows[0])
  })

  app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }))
  app.use((err, _req, res, _next) => {
    if (err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({ error: 'Solicitud inválida.' })
    }
    console.error(err.message)
    res.status(500).json({ error: 'No se pudo procesar la solicitud.' })
  })
  return app
}
