import { apiFetch, apiListarTodos } from './client.js';

export function listarEquipamientos(options) {
  return apiListarTodos('/equipamientos/', options);
}

export function listarCategorias(options) {
  return apiListarTodos('/categorias/', options);
}

export function crearEquipamiento(datos) {
  return apiFetch('/equipamientos/', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export function actualizarEquipamiento(id, datos) {
  return apiFetch(`/equipamientos/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}

export function eliminarEquipamiento(id) {
  return apiFetch(`/equipamientos/${id}/`, { method: 'DELETE' });
}
