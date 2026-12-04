import { useEffect, useMemo, useState } from 'react';

import { listarReservas } from '../api/reservas';
import { listarParticipantes } from '../api/participantes';
import {
  listarReservaParticipantes,
  crearReservaParticipante,
  actualizarReservaParticipante,
  eliminarReservaParticipante,
} from '../api/reservaParticipantes';

import './AsociarParticipantes.css';

const ROLES_PARTICIPANTE = [
  { value: 'DOCENTE', label: 'Docente' },
  { value: 'AYUDANTE_DOCENTE', label: 'Ayudante docente' },
  { value: 'ESTUDIANTE', label: 'Estudiante' },
  { value: 'OBSERVADOR', label: 'Observador' },
  { value: 'VISITA', label: 'Visita' },
  { value: 'OTRO', label: 'Otro' },
];

const ESTADOS_VISIBLES = ['Pendiente', 'Confirmada', 'Finalizada'];

function formatearFecha(fecha) {
  if (!fecha) return '-';

  return new Date(`${fecha}T12:00:00`).toLocaleDateString('es-AR');
}

function obtenerNombreParticipante(participante) {
  return `${participante.nombres || ''} ${participante.apellidos || ''}`.trim();
}

function obtenerNombreRol(valor) {
  return ROLES_PARTICIPANTE.find(rol => rol.value === valor)?.label || valor || 'Otro';
}

export default function AsociarParticipantes() {
  const [reservas, setReservas] = useState([]);
  const [participantes, setParticipantes] = useState([]);
  const [asociaciones, setAsociaciones] = useState([]);

  const [reservaSeleccionada, setReservaSeleccionada] = useState(null);
  const [participantesSeleccionados, setParticipantesSeleccionados] = useState([]);

  const [filtro, setFiltro] = useState('');
  const [rolNuevo, setRolNuevo] = useState('ESTUDIANTE');

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  async function cargarDatos() {
    setCargando(true);
    setError('');

    try {
      const [reservasData, participantesData, asociacionesData] = await Promise.all([
        listarReservas(),
        listarParticipantes(),
        listarReservaParticipantes(),
      ]);

      setReservas(reservasData);
      setParticipantes(participantesData);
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

  const reservasVisibles = useMemo(
    () => reservas.filter(reserva => ESTADOS_VISIBLES.includes(reserva.estado)),
    [reservas]
  );

  const reservaActual = reservasVisibles.find(
    reserva => String(reserva.id_reserva) === String(reservaSeleccionada)
  );

  const asociacionesReserva = useMemo(
    () => asociaciones.filter(
      asociacion => String(asociacion.reserva) === String(reservaSeleccionada)
    ),
    [asociaciones, reservaSeleccionada]
  );

  const participantesAsociados = useMemo(
    () => asociacionesReserva.map(asociacion => ({
      ...asociacion,
      datosParticipante: participantes.find(
        participante =>
          String(participante.id_participante) === String(asociacion.participante)
      ),
    })),
    [asociacionesReserva, participantes]
  );

  const idsAsociados = useMemo(
    () => new Set(asociacionesReserva.map(asociacion => String(asociacion.participante))),
    [asociacionesReserva]
  );

  const participantesDisponibles = useMemo(() => {
    const termino = filtro.trim().toLowerCase();

    return participantes.filter(participante => {
      if (idsAsociados.has(String(participante.id_participante))) {
        return false;
      }

      if (!termino) return true;

      const nombre = obtenerNombreParticipante(participante).toLowerCase();
      const documento = String(participante.numero_documento || '').toLowerCase();

      return nombre.includes(termino) || documento.includes(termino);
    });
  }, [participantes, idsAsociados, filtro]);

  const estadoReserva = reservaActual?.estado;

  const puedeAsociar = ['Pendiente', 'Confirmada'].includes(estadoReserva);
  const puedeRegistrarAsistencia = ['Confirmada', 'Finalizada'].includes(estadoReserva);

  function cambiarSeleccionParticipante(id) {
    setParticipantesSeleccionados(actuales =>
      actuales.includes(id)
        ? actuales.filter(item => item !== id)
        : [...actuales, id]
    );
  }

  async function agregarParticipantes() {
    if (!reservaActual || participantesSeleccionados.length === 0) return;

    setGuardando(true);
    setError('');
    setMensaje('');

    let agregados = 0;

    try {
      for (const participanteId of participantesSeleccionados) {
        await crearReservaParticipante({
          reserva: reservaActual.id_reserva,
          participante: participanteId,
          rol: rolNuevo,
        });

        agregados += 1;
      }

      setParticipantesSeleccionados([]);
      setFiltro('');
      setMensaje(
        agregados === 1
          ? 'Participante asociado correctamente.'
          : `${agregados} participantes asociados correctamente.`
      );

      await cargarDatos();
    } catch (err) {
      setError(
        agregados > 0
          ? `Se asociaron ${agregados} participantes, pero ocurrió un error: ${err.message}`
          : err.message || 'No se pudieron asociar los participantes.'
      );

      await cargarDatos();
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarRol(asociacionId, nuevoRol) {
    setError('');
    setMensaje('');

    try {
      await actualizarReservaParticipante(asociacionId, {
        rol: nuevoRol,
      });

      setMensaje('Rol actualizado correctamente.');
      await cargarDatos();
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el rol.');
    }
  }

  async function cambiarAsistencia(asociacionId, valor) {
    setError('');
    setMensaje('');

    let presente = null;

    if (valor === 'true') presente = true;
    if (valor === 'false') presente = false;

    try {
      await actualizarReservaParticipante(asociacionId, {
        presente,
      });

      setMensaje('Asistencia actualizada correctamente.');
      await cargarDatos();
    } catch (err) {
      setError(err.message || 'No se pudo actualizar la asistencia.');
    }
  }

  async function quitarParticipante(asociacionId) {
    const confirmar = window.confirm(
      '¿Querés quitar este participante de la reserva?'
    );

    if (!confirmar) return;

    setError('');
    setMensaje('');

    try {
      await eliminarReservaParticipante(asociacionId);

      setMensaje('Participante quitado de la reserva.');
      await cargarDatos();
    } catch (err) {
      setError(err.message || 'No se pudo quitar el participante.');
    }
  }

  function obtenerValorAsistencia(presente) {
    if (presente === true) return 'true';
    if (presente === false) return 'false';
    return '';
  }

  return (
    <section className="panel asociar-panel">
      <div className="panel-heading">
        <div>
          <h3>Asociar participantes</h3>
          <p>
            Seleccioná una reserva para consultar y gestionar sus participantes.
          </p>
        </div>

        <span className="asociar-total">
          {reservasVisibles.length} reservas
        </span>
      </div>

      {error && (
        <p className="asociar-error" role="alert">
          {error}
        </p>
      )}

      {mensaje && (
        <p className="asociar-aviso" role="status">
          {mensaje}
        </p>
      )}

      {cargando ? (
        <div className="asociar-vacio">
          <strong>Cargando información...</strong>
        </div>
      ) : (
        <div className="asociar-layout">
          <section className="asociar-card asociar-lista">
            <h3>Reservas</h3>

            {reservasVisibles.length === 0 ? (
              <div className="asociar-vacio">
                <strong>No hay reservas disponibles</strong>
                <p>No se encontraron reservas pendientes, confirmadas o finalizadas.</p>
              </div>
            ) : (
              reservasVisibles.map(reserva => (
                <button
                  key={reserva.id_reserva}
                  type="button"
                  className={`asociar-reserva ${
                    String(reservaSeleccionada) === String(reserva.id_reserva)
                      ? 'activa'
                      : ''
                  }`}
                  onClick={() => {
                    setReservaSeleccionada(reserva.id_reserva);
                    setParticipantesSeleccionados([]);
                    setFiltro('');
                    setMensaje('');
                    setError('');
                  }}
                >
                  <span className="asociar-reserva-info">
                    <strong>
                      {reserva.actividad_nombre || `Reserva ${reserva.id_reserva}`}
                    </strong>

                    <span className="asociar-muted">
                      {formatearFecha(reserva.fecha_reserva)}
                    </span>

                    <span className="asociar-muted">
                      {reserva.horario_inicio} - {reserva.horario_fin}
                    </span>
                  </span>

                  <span className="asociar-muted">
                    {reserva.estado}
                  </span>
                </button>
              ))
            )}
          </section>

          <section className="asociar-card asociar-detalle">
            {!reservaActual ? (
              <div className="asociar-vacio">
                <strong>Seleccioná una reserva</strong>
                <p>
                  Elegí una reserva de la lista para consultar sus participantes.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <h2>{reservaActual.actividad_nombre || 'Reserva seleccionada'}</h2>

                  <p className="asociar-muted">
                    Reserva #{reservaActual.id_reserva} ·{' '}
                    {formatearFecha(reservaActual.fecha_reserva)} ·{' '}
                    {reservaActual.horario_inicio} - {reservaActual.horario_fin}
                  </p>

                  <p className="asociar-muted">
                    Estado: <strong>{estadoReserva}</strong>
                  </p>

                  {reservaActual.detalle && (
                    <p className="asociar-muted">
                      {reservaActual.detalle}
                    </p>
                  )}
                </div>

                <div>
                  <h3>Participantes asociados ({participantesAsociados.length})</h3>

                  {participantesAsociados.length === 0 ? (
                    <div className="asociar-vacio">
                      <strong>No hay participantes asociados</strong>
                      <p>Podés agregar participantes desde el listado inferior.</p>
                    </div>
                  ) : (
                    <div className="asociar-tabla-wrapper">
                      <table className="asociar-tabla">
                        <thead>
                          <tr>
                            <th>Participante</th>
                            <th>Documento</th>
                            <th>Rol</th>
                            <th>Asistencia</th>
                            {puedeAsociar && <th>Acciones</th>}
                          </tr>
                        </thead>

                        <tbody>
                          {participantesAsociados.map(asociacion => {
                            const participante = asociacion.datosParticipante;

                            return (
                              <tr key={asociacion.id_reserva_participante}>
                                <td>
                                  {participante
                                    ? obtenerNombreParticipante(participante)
                                    : `Participante #${asociacion.participante}`}
                                </td>

                                <td>
                                  {participante?.numero_documento || '-'}
                                </td>

                                <td>
                                  {puedeAsociar ? (
                                    <select
                                      value={asociacion.rol}
                                      onChange={event =>
                                        cambiarRol(
                                          asociacion.id_reserva_participante,
                                          event.target.value
                                        )
                                      }
                                      aria-label="Rol del participante"
                                    >
                                      {ROLES_PARTICIPANTE.map(rol => (
                                        <option key={rol.value} value={rol.value}>
                                          {rol.label}
                                        </option>
                                      ))}
                                    </select>
                                  ) : (
                                    obtenerNombreRol(asociacion.rol)
                                  )}
                                </td>

                                <td>
                                  {puedeRegistrarAsistencia ? (
                                    <select
                                      className="asociar-asistencia"
                                      value={obtenerValorAsistencia(asociacion.presente)}
                                      onChange={event =>
                                        cambiarAsistencia(
                                          asociacion.id_reserva_participante,
                                          event.target.value
                                        )
                                      }
                                      aria-label="Asistencia del participante"
                                    >
                                      <option value="">Sin registrar</option>
                                      <option value="true">Presente</option>
                                      <option value="false">Ausente</option>
                                    </select>
                                  ) : (
                                    'Sin registrar'
                                  )}
                                </td>

                                {puedeAsociar && (
                                  <td>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        quitarParticipante(
                                          asociacion.id_reserva_participante
                                        )
                                      }
                                    >
                                      Quitar
                                    </button>
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {puedeAsociar ? (
                  <div>
                    <h3>Agregar participantes</h3>

                    <p className="asociar-muted">
                      Buscá por nombre, apellido o número de documento.
                    </p>

                    <input
                      type="search"
                      className="asociar-busqueda"
                      placeholder="Buscar participante..."
                      value={filtro}
                      onChange={event => setFiltro(event.target.value)}
                    />

                    <div className="form-group">
                      <label htmlFor="asociar-rol">Rol de los participantes seleccionados</label>

                      <select
                        id="asociar-rol"
                        value={rolNuevo}
                        onChange={event => setRolNuevo(event.target.value)}
                      >
                        {ROLES_PARTICIPANTE.map(rol => (
                          <option key={rol.value} value={rol.value}>
                            {rol.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {participantesDisponibles.length === 0 ? (
                      <div className="asociar-vacio">
                        <strong>No hay participantes disponibles</strong>
                        <p>
                          No se encontraron participantes que coincidan con la búsqueda.
                        </p>
                      </div>
                    ) : (
                      <>
                        {participantesDisponibles.map(participante => {
                          const id = participante.id_participante;

                          return (
                            <label
                              key={id}
                              className={`asociar-opcion ${
                                participantesSeleccionados.includes(id)
                                  ? 'seleccionada'
                                  : ''
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={participantesSeleccionados.includes(id)}
                                onChange={() => cambiarSeleccionParticipante(id)}
                              />

                              <span className="asociar-opcion-info">
                                <strong>
                                  {obtenerNombreParticipante(participante)}
                                </strong>

                                <span className="asociar-muted">
                                  {participante.tipo_documento || 'Documento'}:{' '}
                                  {participante.numero_documento || '-'}
                                </span>
                              </span>
                            </label>
                          );
                        })}

                        <p className="asociar-muted">
                          {participantesSeleccionados.length} participantes seleccionados.
                        </p>

                        <button
                          type="button"
                          disabled={
                            participantesSeleccionados.length === 0 || guardando
                          }
                          onClick={agregarParticipantes}
                        >
                          {guardando
                            ? 'Asociando...'
                            : 'Agregar participantes'}
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <p className="asociar-aviso">
                    Esta reserva está finalizada. No se pueden agregar ni quitar
                    participantes; solamente se puede consultar y registrar asistencia.
                  </p>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
