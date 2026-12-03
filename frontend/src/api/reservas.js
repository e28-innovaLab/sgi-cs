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

// Obtener todos los estados de reserva.
export function listarEstadosReservas(options) {
  return apiListarTodos('/estados-reservas/', options);
}


// Confirmar una reserva.
export function confirmarReserva(id) {
  return apiFetch(`/reservas/${id}/confirmar/`, {
    method: 'POST',
  });
}

// Rechazar una reserva.
export function rechazarReserva(id) {
  return apiFetch(`/reservas/${id}/rechazar/`, {
    method: 'POST',
  });
}

// Cancelar una reserva.
export function cancelarReserva(id) {
  return apiFetch(`/reservas/${id}/cancelar/`, {
    method: 'POST',
  });
}

// Finalizar una reserva.
export function finalizarReserva(id) {
  return apiFetch(`/reservas/${id}/finalizar/`, {
    method: 'POST',
  });
}

// Actualizar los estados de todas las reservas vencidas.
export function actualizarEstadosReservas() {
  return apiFetch('/reservas/actualizar-estados/', {
    method: 'POST',
  });
}


// Consultar equipamiento disponible para una reserva.
export function listarEquipamientoDisponible(id) {
  return apiFetch(`/reservas/${id}/equipamiento-disponible/`);
}

// Crear una solicitud de equipamiento para una reserva.
export function solicitarEquipamiento(id, datos) {
  return apiFetch(`/reservas/${id}/solicitar-equipamiento/`, {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

// Eliminar una solicitud de equipamiento de una reserva.
export function eliminarSolicitudEquipamiento(id, equipamientoId) {
  return apiFetch(`/reservas/${id}/eliminar-solicitud-equipamiento/`, {
    method: 'DELETE',
    body: JSON.stringify({
      equipamiento_id: equipamientoId,
    }),
  });
}