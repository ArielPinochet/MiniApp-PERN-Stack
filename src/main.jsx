import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider, useSelector } from 'react-redux'
import App from './App.jsx'
import { store, loadPosts, createPost, deletePost } from './store.js'

function Posts() {
  const posts = useSelector(state => state.posts)
  const filter = useSelector(state => state.filter)
  const loading = useSelector(state => state.loading)
  const loadFailed = useSelector(state => state.loadFailed)
  const busy = useSelector(state => state.busy)
  const error = useSelector(state => state.error)
  const visible = posts.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()))

  return <App posts={visible} filter={filter} loading={loading} loadFailed={loadFailed} busy={busy} error={error}
    onFilter={payload => store.dispatch({ type: 'filter', payload })}
    onCreate={createPost} onDelete={deletePost} />
}

// Una petición por carga, independiente de los remontajes de StrictMode.
loadPosts()
createRoot(document.getElementById('root')).render(
  <StrictMode><Provider store={store}><Posts /></Provider></StrictMode>
)
