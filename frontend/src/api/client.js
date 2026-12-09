const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')

export async function apiFetch(endpoint, options = {}) {
  const token = sessionStorage.getItem('token')

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (token) {
    headers.Authorization = `Token ${token}`
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (response.status === 204) {
    return null
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const errores = data && typeof data === 'object'
      ? Object.values(data).flat()
      : []

    const mensaje =
      data?.detail ||
      errores.find(error => typeof error === 'string') ||
      'Ocurrió un error al comunicarse con el servidor.'

    throw new Error(mensaje)
  }

  return data
}

// DRF puede devolver el enlace siguiente con la dirección interna del backend.
// Reutilizamos la URL pública configurada y conservamos los filtros de la página siguiente.
export async function apiListarTodos(endpoint, options = {}) {
  const ruta = endpoint.split('?')[0]
  const registros = []
  let pagina = endpoint
  while (pagina) {
    const respuesta = await apiFetch(pagina, options)
    if (Array.isArray(respuesta)) return registros.concat(respuesta)
    if (!Array.isArray(respuesta?.results)) throw new Error('La API devolvió una lista inválida.')
    registros.push(...respuesta.results)
    pagina = respuesta.next ? ruta + new URL(respuesta.next, window.location.origin).search : null
  }
  return registros
}
