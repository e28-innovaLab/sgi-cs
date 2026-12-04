import { apiFetch, apiListarTodos } from './client';

export function listarParticipantes(options) {
  return apiListarTodos('/participantes/', options);
}

export function crearParticipante(datos) {
  return apiFetch('/participantes/', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export function obtenerParticipante(id) {
  return apiFetch(`/participantes/${id}/`);
}

export function actualizarParticipante(id, datos) {
  return apiFetch(`/participantes/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}

export function eliminarParticipante(id) {
  return apiFetch(`/participantes/${id}/`, {
    method: 'DELETE',
  });
}
