import { apiFetch } from './client';

export function listarUsuarios() {
  return apiFetch('/usuarios/');
}

export function crearUsuario(datos) {
  return apiFetch('/usuarios/', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export function obtenerUsuario(id) {
  return apiFetch(`/usuarios/${id}/`);
}

export function actualizarUsuario(id, datos) {
  return apiFetch(`/usuarios/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}
