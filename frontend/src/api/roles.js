import { apiFetch } from './client';

export function listarRoles() {
  return apiFetch('/roles/');
}
