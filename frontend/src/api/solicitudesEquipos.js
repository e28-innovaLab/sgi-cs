import { apiFetch, apiListarTodos } from './client.js';

// Obtener todas las solicitudes de equipamiento visibles para el usuario.
export function listarSolicitudesEquipos(options) {
  return apiListarTodos('/solicitudes-equipo/', options);
}

// Obtener una solicitud específica.
export function obtenerSolicitudEquipo(id) {
  return apiFetch(`/solicitudes-equipo/${id}/`);
}

// Actualizar una solicitud existente.
export function actualizarSolicitudEquipo(id, datos) {
  return apiFetch(`/solicitudes-equipo/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}