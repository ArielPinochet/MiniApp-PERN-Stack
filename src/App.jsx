import React, { useState } from 'react'
import './style.css'

export default function App({ posts, filter, onFilter, onCreate, onDelete, loading, loadFailed, busy, error }) {
  const [search, setSearch] = useState(filter)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const disabled = loading || loadFailed || busy
  const valid = name.trim() && description.trim()

  function handleSearch(event) {
    event.preventDefault()
    onFilter(search.trim())
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (disabled || !valid) return

    const created = await onCreate({ name: name.trim(), description: description.trim() })
    if (created) {
      setName('')
      setDescription('')
    }
  }

  return (
    <main>
      <header>
        <h1>Posts</h1>
        <form role="search" onSubmit={handleSearch}>
          <input
            type="search"
            aria-label="Filtrar por nombre"
            placeholder="Filtrar por nombre"
            value={search}
            onChange={event => {
              setSearch(event.target.value)
              if (!event.target.value) onFilter('')
            }}
            disabled={disabled}
          />
          <button type="submit" disabled={disabled}>Buscar</button>
        </form>
      </header>

      {error && <p role="alert">{error}</p>}
      <div className="list">
        <table aria-label="Posts" aria-busy={loading || busy}>
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Descripción</th>
              <th scope="col">Acción</th>
            </tr>
          </thead>
          <tbody>
            {posts.map(post => (
              <tr key={post.id}>
                <th scope="row">{post.name}</th>
                <td>{post.description}</td>
                <td>
                  <button
                    className="delete"
                    aria-label={`Eliminar ${post.name}`}
                    disabled={disabled}
                    onClick={() => onDelete(post.id)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div role="status">
          {loading && <p>Cargando posts…</p>}
          {!loading && !error && posts.length === 0 && (
            <p>{filter.trim() ? 'No hay coincidencias para este nombre.' : 'Todavía no hay posts.'}</p>
          )}
        </div>
      </div>

      <form className="create" onSubmit={handleSubmit} aria-label="Nuevo post">
        <label>
          Nombre
          <input required value={name} disabled={disabled} onChange={event => setName(event.target.value)} />
        </label>
        <label>
          Descripción
          <textarea
            required
            rows={1}
            value={description}
            disabled={disabled}
            onChange={event => setDescription(event.target.value)}
          />
        </label>
        <button type="submit" disabled={disabled || !valid}>Crear post</button>
      </form>
    </main>
  )
}
