import { apiFetch, apiListarTodos } from './client.js';

export function listarCategorias(options) {
  return apiListarTodos('/categorias/', options);
}

export function crearCategoria(datos) {
  return apiFetch('/categorias/', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export function actualizarCategoria(id, datos) {
  return apiFetch(`/categorias/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}

export function eliminarCategoria(id) {
  return apiFetch(`/categorias/${id}/`, {
    method: 'DELETE',
  });
}
