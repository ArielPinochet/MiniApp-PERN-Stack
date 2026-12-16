import { legacy_createStore as createStore } from 'redux'

const initial = { posts: [], filter: '', loading: true, loadFailed: false, busy: false, error: '' }

function reducer(state = initial, { type, payload }) {
  switch (type) {
    case 'loaded':
      return { ...state, posts: payload, loading: false }
    case 'filter':
      return { ...state, filter: payload }
    case 'saving':
      return { ...state, busy: true, error: '' }
    case 'created':
      return { ...state, busy: false, posts: [payload, ...state.posts] }
    case 'deleted':
      return { ...state, busy: false, posts: state.posts.filter(p => p.id !== payload.id) }
    case 'failed':
      return { ...state, busy: false, loadFailed: state.loading, loading: false, error: payload }
    default:
      return state
  }
}

export const store = createStore(reducer)

async function request(type, path = '', options = {}) {
  if (options.method) store.dispatch({ type: 'saving' })
  try {
    const response = await fetch('/api/posts' + path, options)
    const payload = await response.json()
    if (!response.ok) throw new Error(payload?.error || 'No se pudo procesar la solicitud.')
    store.dispatch({ type, payload })
    return true
  } catch (error) {
    const message = error instanceof TypeError || error instanceof SyntaxError
      ? 'No se pudo conectar con el servidor. Recarga la página.'
      : error.message
    store.dispatch({ type: 'failed', payload: message })
    return false
  }
}

export const loadPosts = () => request('loaded')
export const deletePost = id => request('deleted', '/' + id, { method: 'DELETE' })
export const createPost = post => request('created', '', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(post)
})
