import { apiFetch, apiListarTodos } from './client';

// Obtener todas las asociaciones entre usuarios y reservas.
export function listarUsuarioReservas(options) {
  return apiListarTodos('/usuarios-reservas/', options);
}

// Asociar un usuario a una reserva.
export function crearUsuarioReserva(datos) {
  return apiFetch('/usuarios-reservas/', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

// Actualizar una asociación, por ejemplo, transferir la condición de solicitante.
export function actualizarUsuarioReserva(id, datos) {
  return apiFetch(`/usuarios-reservas/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}

// Quitar la asociación entre un usuario y una reserva.
export function eliminarUsuarioReserva(id) {
  return apiFetch(`/usuarios-reservas/${id}/`, {
    method: 'DELETE',
  });
}
