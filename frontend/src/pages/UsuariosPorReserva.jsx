import { useEffect, useMemo, useState } from 'react';

import { listarUsuarios } from '../api/usuarios';
import { listarReservas } from '../api/reservas';
import {
  listarUsuarioReservas,
  crearUsuarioReserva,
  actualizarUsuarioReserva,
  eliminarUsuarioReserva,
} from '../api/usuarioReservas';

import './UsuariosPorReserva.css';

function formatearFecha(fecha) {
  if (!fecha) return '-';
  return new Date(`${fecha}T12:00:00`).toLocaleDateString('es-AR');
}

function obtenerNombreUsuario(usuario) {
  const nombreCompleto =
    `${usuario.first_name || ''} ${usuario.last_name || ''}`.trim();

  return nombreCompleto || usuario.username || `Usuario #${usuario.id_usuario}`;
}

function obtenerNombreReserva(reserva) {
  return reserva?.actividad_nombre || `Reserva #${reserva?.id_reserva}`;
}

export default function UsuariosPorReserva() {
  const [usuarios, setUsuarios] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [asociaciones, setAsociaciones] = useState([]);

  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [reservaNueva, setReservaNueva] = useState('');
  const [filtro, setFiltro] = useState('');

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  async function cargarDatos() {
    setCargando(true);
    setError('');

    try {
      const [usuariosData, reservasData, asociacionesData] = await Promise.all([
        listarUsuarios(),
        listarReservas(),
        listarUsuarioReservas(),
      ]);

      // El endpoint de usuarios utiliza paginación de DRF.
      setUsuarios(
        Array.isArray(usuariosData)
          ? usuariosData
          : usuariosData.results || []
      );

      setReservas(reservasData);
      setAsociaciones(asociacionesData);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los datos.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  const usuarioActual = useMemo(
    () =>
      usuarios.find(
        usuario =>
          String(usuario.id_usuario) === String(usuarioSeleccionado)
      ),
    [usuarios, usuarioSeleccionado]
  );

  const asociacionesUsuario = useMemo(
    () =>
      asociaciones
        .filter(
          asociacion =>
            String(asociacion.usuario) === String(usuarioSeleccionado)
        )
        .map(asociacion => ({
          ...asociacion,
          datosReserva: reservas.find(
            reserva =>
              String(reserva.id_reserva) === String(asociacion.reserva)
          ),
        }))
        .sort((a, b) => {
          const fechaA = a.datosReserva?.fecha_reserva || '';
          const fechaB = b.datosReserva?.fecha_reserva || '';
          return fechaB.localeCompare(fechaA);
        }),
    [asociaciones, reservas, usuarioSeleccionado]
  );

  const idsReservasAsociadas = useMemo(
    () =>
      new Set(
        asociacionesUsuario.map(asociacion => String(asociacion.reserva))
      ),
    [asociacionesUsuario]
  );

  const reservasDisponibles = useMemo(
    () =>
      reservas.filter(
        reserva => !idsReservasAsociadas.has(String(reserva.id_reserva))
      ),
    [reservas, idsReservasAsociadas]
  );

  const usuariosFiltrados = useMemo(() => {
    const termino = filtro.trim().toLowerCase();

    if (!termino) return usuarios;

    return usuarios.filter(usuario => {
      const nombre = obtenerNombreUsuario(usuario).toLowerCase();
      const username = String(usuario.username || '').toLowerCase();
      const email = String(usuario.email || '').toLowerCase();
      const documento = String(usuario.numero_documento || '').toLowerCase();

      return (
        nombre.includes(termino) ||
        username.includes(termino) ||
        email.includes(termino) ||
        documento.includes(termino)
      );
    });
  }, [usuarios, filtro]);

  async function asociarReserva() {
    if (!usuarioActual || !reservaNueva) return;

    setGuardando(true);
    setError('');
    setMensaje('');

    try {
      await crearUsuarioReserva({
        usuario: usuarioActual.id_usuario,
        reserva: Number(reservaNueva),
        solicitante: false,
      });

      setReservaNueva('');
      setMensaje('Usuario asociado a la reserva correctamente.');
      await cargarDatos();
    } catch (err) {
      setError(err.message || 'No se pudo asociar el usuario a la reserva.');
    } finally {
      setGuardando(false);
    }
  }

  async function transferirSolicitante(asociacion) {
    const reserva = asociacion.datosReserva;

    const confirmar = window.confirm(
      `¿Querés transferir la responsabilidad de solicitante de la reserva #${asociacion.reserva} a ${obtenerNombreUsuario(usuarioActual)}?`
    );

    if (!confirmar) return;

    setGuardando(true);
    setError('');
    setMensaje('');

    try {
      await actualizarUsuarioReserva(
        asociacion.id_usuario_por_reserva,
        { solicitante: true }
      );

      setMensaje(
        `Ahora ${obtenerNombreUsuario(usuarioActual)} es el solicitante de ${obtenerNombreReserva(reserva)}.`
      );

      await cargarDatos();
    } catch (err) {
      setError(err.message || 'No se pudo transferir la responsabilidad.');
    } finally {
      setGuardando(false);
    }
  }

  async function quitarAsociacion(asociacion) {
    if (asociacion.solicitante) {
      setError(
        'No podés quitar directamente al solicitante. Primero transferí esa responsabilidad a otro usuario asociado.'
      );
      return;
    }

    const confirmar = window.confirm(
      `¿Querés quitar a ${obtenerNombreUsuario(usuarioActual)} de la reserva #${asociacion.reserva}?`
    );

    if (!confirmar) return;

    setGuardando(true);
    setError('');
    setMensaje('');

    try {
      await eliminarUsuarioReserva(asociacion.id_usuario_por_reserva);

      setMensaje('Asociación eliminada correctamente.');
      await cargarDatos();
    } catch (err) {
      setError(err.message || 'No se pudo quitar la asociación.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="panel usuarios-reserva-panel">
      <div className="panel-heading">
        <div>
          <h3>Usuarios por reserva</h3>
          <p>
            Seleccioná un usuario para consultar y gestionar sus reservas asociadas.
          </p>
        </div>

        <span className="usuarios-reserva-total">
          {usuarios.length} usuarios
        </span>
      </div>

      {error && (
        <p className="usuarios-reserva-error" role="alert">
          {error}
        </p>
      )}

      {mensaje && (
        <p className="usuarios-reserva-aviso" role="status">
          {mensaje}
        </p>
      )}

      {cargando ? (
        <div className="usuarios-reserva-vacio">
          <strong>Cargando información...</strong>
        </div>
      ) : (
        <div className="usuarios-reserva-layout">
          <section className="usuarios-reserva-card usuarios-reserva-lista">
            <h3>Usuarios</h3>

            <input
              type="search"
              className="usuarios-reserva-busqueda"
              placeholder="Buscar usuario..."
              value={filtro}
              onChange={event => setFiltro(event.target.value)}
              aria-label="Buscar usuario"
            />

            {usuariosFiltrados.length === 0 ? (
              <div className="usuarios-reserva-vacio">
                <strong>No se encontraron usuarios</strong>
              </div>
            ) : (
              usuariosFiltrados.map(usuario => (
                <button
                  key={usuario.id_usuario}
                  type="button"
                  className={`usuarios-reserva-item ${
                    String(usuarioSeleccionado) === String(usuario.id_usuario)
                      ? 'activo'
                      : ''
                  }`}
                  onClick={() => {
                    setUsuarioSeleccionado(usuario.id_usuario);
                    setReservaNueva('');
                    setError('');
                    setMensaje('');
                  }}
                >
                  <span>
                    <strong>{obtenerNombreUsuario(usuario)}</strong>
                    <small>@{usuario.username}</small>
                    {usuario.email && <small>{usuario.email}</small>}
                  </span>
                </button>
              ))
            )}
          </section>

          <section className="usuarios-reserva-card usuarios-reserva-detalle">
            {!usuarioActual ? (
              <div className="usuarios-reserva-vacio">
                <strong>Seleccioná un usuario</strong>
                <p>
                  Elegí un usuario de la lista para consultar sus reservas asociadas.
                </p>
              </div>
            ) : (
              <>
                <div className="usuarios-reserva-encabezado">
                  <h2>{obtenerNombreUsuario(usuarioActual)}</h2>
                  <p>@{usuarioActual.username}</p>
                  {usuarioActual.email && <p>{usuarioActual.email}</p>}
                </div>

                <div>
                  <h3>
                    Reservas asociadas ({asociacionesUsuario.length})
                  </h3>

                  {asociacionesUsuario.length === 0 ? (
                    <div className="usuarios-reserva-vacio">
                      <strong>Este usuario no tiene reservas asociadas</strong>
                    </div>
                  ) : (
                    <div className="usuarios-reserva-tabla-wrapper">
                      <table className="usuarios-reserva-tabla">
                        <thead>
                          <tr>
                            <th>Reserva</th>
                            <th>Fecha</th>
                            <th>Horario</th>
                            <th>Estado</th>
                            <th>Solicitante</th>
                            <th>Acciones</th>
                          </tr>
                        </thead>

                        <tbody>
                          {asociacionesUsuario.map(asociacion => {
                            const reserva = asociacion.datosReserva;

                            return (
                              <tr key={asociacion.id_usuario_por_reserva}>
                                <td>
                                  {obtenerNombreReserva(reserva)}
                                </td>
                                <td>
                                  {formatearFecha(reserva?.fecha_reserva)}
                                </td>
                                <td>
                                  {reserva
                                    ? `${reserva.horario_inicio} - ${reserva.horario_fin}`
                                    : '-'}
                                </td>
                                <td>{reserva?.estado || '-'}</td>
                                <td>
                                  {asociacion.solicitante ? 'Sí' : 'No'}
                                </td>
                                <td>
                                  <div className="usuarios-reserva-acciones">
                                    {!asociacion.solicitante && (
                                      <button
                                        type="button"
                                        disabled={guardando}
                                        onClick={() =>
                                          transferirSolicitante(asociacion)
                                        }
                                      >
                                        Hacer solicitante
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      disabled={guardando || asociacion.solicitante}
                                      onClick={() =>
                                        quitarAsociacion(asociacion)
                                      }
                                    >
                                      Quitar
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="usuarios-reserva-agregar">
                  <h3>Asociar a otra reserva</h3>
                  <p>
                    Seleccioná una reserva para asociar a este usuario.
                  </p>

                  {reservasDisponibles.length === 0 ? (
                    <div className="usuarios-reserva-vacio">
                      <strong>No hay reservas disponibles para asociar</strong>
                    </div>
                  ) : (
                    <>
                      <select
                        value={reservaNueva}
                        onChange={event => setReservaNueva(event.target.value)}
                        aria-label="Seleccionar reserva"
                      >
                        <option value="">Seleccionar reserva...</option>
                        {reservasDisponibles.map(reserva => (
                          <option
                            key={reserva.id_reserva}
                            value={reserva.id_reserva}
                          >
                            {obtenerNombreReserva(reserva)} —{' '}
                            {formatearFecha(reserva.fecha_reserva)} —{' '}
                            {reserva.estado}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={!reservaNueva || guardando}
                        onClick={asociarReserva}
                      >
                        {guardando ? 'Guardando...' : 'Asociar usuario'}
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
