import { apiFetch, apiListarTodos } from './client';

// Obtener todas las reservas.
export function listarReservas(options) {
  return apiListarTodos('/reservas/', options);
}

// Crear una nueva reserva.
export function crearReserva(datos) {
  return apiFetch('/reservas/', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

// Obtener una reserva específica.
export function obtenerReserva(id) {
  return apiFetch(`/reservas/${id}/`);
}

// Consultar aulas disponibles para una fecha y horario.
export function listarAulasDisponibles(fecha, horaInicio, horaFin) {
  const parametros = new URLSearchParams({
    fecha,
    hora_inicio: horaInicio,
    hora_fin: horaFin,
  });

  return apiFetch(`/aulas-disponibles/?${parametros.toString()}`);
}

// Asignar aulas a una reserva.
export function asignarAulasReserva(id, aulasIds) {
  return apiFetch(`/reservas/${id}/asignar-aulas/`, {
    method: 'POST',
    body: JSON.stringify({
      aulas_ids: aulasIds,
    }),
  });
}

// Quitar un aula de una reserva.
export function quitarAulaReserva(id, aulaId) {
  return apiFetch(`/reservas/${id}/quitar-aula/`, {
    method: 'DELETE',
    body: JSON.stringify({
      aula_id: aulaId,
    }),
  });
}

// Actualizar una reserva existente.
export function actualizarReserva(id, datos) {
  return apiFetch(`/reservas/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}

// Eliminar una reserva.
export function eliminarReserva(id) {
  return apiFetch(`/reservas/${id}/`, {
    method: 'DELETE',
  });
}
