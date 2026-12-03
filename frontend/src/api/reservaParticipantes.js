import { apiFetch, apiListarTodos } from './client';

// Listar todas las asociaciones.
export function listarReservaParticipantes(options) {
  return apiListarTodos('/reservas-participantes/', options);
}

// Asociar un participante a una reserva.
export function crearReservaParticipante(datos) {
  return apiFetch('/reservas-participantes/', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

// Modificar el rol o la asistencia.
export function actualizarReservaParticipante(id, datos) {
  return apiFetch(`/reservas-participantes/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}

// Quitar un participante de una reserva.
export function eliminarReservaParticipante(id) {
  return apiFetch(`/reservas-participantes/${id}/`, {
    method: 'DELETE',
  });
}
