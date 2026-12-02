import { apiFetch, apiListarTodos } from './client.js'

export function listarEspacios(options = {}) {
  return apiListarTodos('/aulas/', options)
}

export function crearEspacio(datos) {
  return apiFetch('/aulas/', { method: 'POST', body: JSON.stringify(datos) })
}

export function actualizarEspacio(id, datos) {
  return apiFetch(`/aulas/${id}/`, { method: 'PATCH', body: JSON.stringify(datos) })
}

export function eliminarEspacio(id) {
  return apiFetch(`/aulas/${id}/`, { method: 'DELETE' })
}
