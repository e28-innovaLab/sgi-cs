import { useEffect, useMemo, useState } from 'react';
import {
  listarReservas,
  listarEquipamientoDisponible,
  solicitarEquipamiento,
  eliminarSolicitudEquipamiento,
} from '../api/reservas';
import {
  listarSolicitudesEquipos,
  actualizarSolicitudEquipo,
} from '../api/solicitudesEquipos';
import { listarEquipamientos } from '../api/equipamiento';
import './SolicitudesEquipos.css';

const ESTADOS_VISIBLES = ['Pendiente', 'Confirmada'];

function formatearFecha(fecha) {
  if (!fecha) return 'Sin fecha';

  const [anio, mes, dia] = fecha.split('-');
  return `${dia}/${mes}/${anio}`;
}

export default function SolicitudesEquipos() {
  const [reservas, setReservas] = useState([]);
  const [reservaSeleccionada, setReservaSeleccionada] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [equipamientos, setEquipamientos] = useState([]);
  const [cargandoEquipamientos, setCargandoEquipamientos] = useState(false);
  const [errorEquipamientos, setErrorEquipamientos] = useState('');

  const [equipoSeleccionado, setEquipoSeleccionado] = useState('');
  const [cantidadSolicitada, setCantidadSolicitada] = useState(1);
  const [cantidadCritica, setCantidadCritica] = useState(1);
  const [enviandoSolicitud, setEnviandoSolicitud] = useState(false);
  const [mensajeSolicitud, setMensajeSolicitud] = useState('');
  const [errorSolicitud, setErrorSolicitud] = useState('');

  const [solicitudes, setSolicitudes] = useState([]);
  const [cargandoSolicitudes, setCargandoSolicitudes] = useState(false);
  const [errorSolicitudes, setErrorSolicitudes] = useState('');

  const [catalogoEquipamientos, setCatalogoEquipamientos] = useState([]);

  // Estados para editar solicitudes.
  const [solicitudEditando, setSolicitudEditando] = useState(null);
  const [cantidadEditada, setCantidadEditada] = useState(1);
  const [cantidadCriticaEditada, setCantidadCriticaEditada] = useState(1);
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);
  const [errorEdicion, setErrorEdicion] = useState('');
  const [mensajeEdicion, setMensajeEdicion] = useState('');

  // Estados para eliminar solicitudes.
  const [solicitudEliminando, setSolicitudEliminando] = useState(null);
  const [errorEliminacion, setErrorEliminacion] = useState('');
  const [mensajeEliminacion, setMensajeEliminacion] = useState('');

  // Cargar reservas pendientes y confirmadas.
  useEffect(() => {
    async function cargarReservas() {
      try {
        setCargando(true);
        setError('');

        const datos = await listarReservas();

        const reservasFiltradas = datos.filter((reserva) =>
          ESTADOS_VISIBLES.includes(reserva.estado)
        );

        setReservas(reservasFiltradas);
      } catch (err) {
        setError(err.message || 'No se pudieron cargar las reservas.');
      } finally {
        setCargando(false);
      }
    }

    cargarReservas();
  }, []);

  // Consultar equipamiento disponible al seleccionar una reserva.
  useEffect(() => {
    async function cargarEquipamientos() {
      setEquipoSeleccionado('');
      setCantidadSolicitada(1);
      setCantidadCritica(1);
      setMensajeSolicitud('');
      setErrorSolicitud('');

      if (!reservaSeleccionada) {
        setEquipamientos([]);
        setErrorEquipamientos('');
        return;
      }

      try {
        setCargandoEquipamientos(true);
        setErrorEquipamientos('');
        setEquipamientos([]);

        const datos = await listarEquipamientoDisponible(
          reservaSeleccionada
        );

        setEquipamientos(datos);
      } catch (err) {
        setErrorEquipamientos(
          err.message || 'No se pudo consultar el equipamiento disponible.'
        );
      } finally {
        setCargandoEquipamientos(false);
      }
    }

    cargarEquipamientos();
  }, [reservaSeleccionada]);

  // Consultar las solicitudes de equipamiento de la reserva seleccionada.
  useEffect(() => {
    async function cargarSolicitudes() {
      setMensajeEliminacion('');
      setErrorEliminacion('');
      
      if (!reservaSeleccionada) {
        setSolicitudes([]);
        setErrorSolicitudes('');
        setCargandoSolicitudes(false);
        return;
      }

      try {
        setCargandoSolicitudes(true);
        setErrorSolicitudes('');
        setSolicitudes([]);

        const datos = await listarSolicitudesEquipos();

        const solicitudesFiltradas = datos.filter(
          (solicitud) =>
            String(solicitud.reserva) === String(reservaSeleccionada)
        );

        setSolicitudes(solicitudesFiltradas);
      } catch (err) {
        setErrorSolicitudes(
          err.message || 'No se pudieron cargar las solicitudes.'
        );
      } finally {
        setCargandoSolicitudes(false);
      }
    }

    cargarSolicitudes();
  }, [reservaSeleccionada]);

  // Cargar el catálogo para obtener los nombres de los equipos.
  useEffect(() => {
    async function cargarCatalogo() {
      try {
        const datos = await listarEquipamientos();
        setCatalogoEquipamientos(datos);
      } catch (err) {
        console.error(
          'No se pudo cargar el catálogo de equipamientos:',
          err
        );
      }
    }

    cargarCatalogo();
  }, []);

  // Obtener la reserva seleccionada.
  const reservaActual = useMemo(
    () =>
      reservas.find(
        (reserva) =>
          String(reserva.id_reserva) === String(reservaSeleccionada)
      ),
    [reservas, reservaSeleccionada]
  );

  // Relacionar cada solicitud con el nombre de su equipamiento.
  const solicitudesConEquipamiento = useMemo(() => {
    return solicitudes.map((solicitud) => {
      const equipo = catalogoEquipamientos.find(
        (item) =>
          Number(item.id_equipo) === Number(solicitud.equipamiento)
      );

      return {
        ...solicitud,
        equipamiento_nombre:
          equipo?.nombre || `Equipo #${solicitud.equipamiento}`,
      };
    });
  }, [solicitudes, catalogoEquipamientos]);

  // Volver a consultar las solicitudes y el stock de la reserva.
  async function recargarDatosReserva() {
    const [solicitudesActualizadas, equipamientosActualizados] =
      await Promise.all([
        listarSolicitudesEquipos(),
        listarEquipamientoDisponible(reservaSeleccionada),
      ]);

    setSolicitudes(
      solicitudesActualizadas.filter(
        (solicitud) =>
          String(solicitud.reserva) === String(reservaSeleccionada)
      )
    );

    setEquipamientos(equipamientosActualizados);
  }

  // Crear una solicitud de equipamiento.
  async function crearSolicitudEquipamiento(event) {
    event.preventDefault();

    if (!equipoSeleccionado) {
      setErrorSolicitud('Seleccioná un equipo.');
      return;
    }

    const cantidad = Number(cantidadSolicitada);
    const critica = Number(cantidadCritica);

    if (
      !Number.isInteger(cantidad) ||
      cantidad <= 0 ||
      !Number.isInteger(critica) ||
      critica <= 0
    ) {
      setErrorSolicitud(
        'Las cantidades deben ser números enteros positivos.'
      );
      return;
    }

    if (critica > cantidad) {
      setErrorSolicitud(
        'La cantidad crítica no puede superar la cantidad solicitada.'
      );
      return;
    }

    const equipo = equipamientos.find(
      (item) => String(item.id_equipamiento) === equipoSeleccionado
    );

    if (!equipo || cantidad > equipo.cantidad_disponible) {
      setErrorSolicitud(
        'La cantidad solicitada supera el equipamiento disponible.'
      );
      return;
    }

    try {
      setEnviandoSolicitud(true);
      setErrorSolicitud('');
      setMensajeSolicitud('');

      const respuesta = await solicitarEquipamiento(
        reservaSeleccionada,
        {
          equipamiento_id: Number(equipoSeleccionado),
          cantidad_solicitada: cantidad,
          cantidad_critica: critica,
        }
      );

      setMensajeSolicitud(
        `Solicitud creada correctamente para ${respuesta.equipamiento_nombre}.`
      );

      setEquipoSeleccionado('');
      setCantidadSolicitada(1);
      setCantidadCritica(1);

      await recargarDatosReserva();
    } catch (err) {
      setErrorSolicitud(
        err.message || 'No se pudo crear la solicitud.'
      );
    } finally {
      setEnviandoSolicitud(false);
    }
  }

  // Preparar una solicitud para editar.
  function iniciarEdicion(solicitud) {
    setSolicitudEditando(solicitud.id_solicitud_por_equipo);
    setCantidadEditada(solicitud.cantidad_solicitada);
    setCantidadCriticaEditada(solicitud.cantidad_critica);
    setErrorEdicion('');
    setMensajeEdicion('');
    setErrorEliminacion('');
    setMensajeEliminacion('');
  }

  // Cancelar la edición.
  function cancelarEdicion() {
    setSolicitudEditando(null);
    setCantidadEditada(1);
    setCantidadCriticaEditada(1);
    setErrorEdicion('');
  }

  // Guardar los cambios de una solicitud.
  async function guardarEdicion(solicitud) {
    const cantidad = Number(cantidadEditada);
    const critica = Number(cantidadCriticaEditada);

    if (
      !Number.isInteger(cantidad) ||
      cantidad <= 0 ||
      !Number.isInteger(critica) ||
      critica <= 0
    ) {
      setErrorEdicion(
        'Las cantidades deben ser números enteros positivos.'
      );
      return;
    }

    if (critica > cantidad) {
      setErrorEdicion(
        'La cantidad crítica no puede superar la cantidad solicitada.'
      );
      return;
    }

    try {
      setGuardandoEdicion(true);
      setErrorEdicion('');
      setMensajeEdicion('');

      await actualizarSolicitudEquipo(
        solicitud.id_solicitud_por_equipo,
        {
          cantidad_solicitada: cantidad,
          cantidad_critica: critica,
        }
      );

      await recargarDatosReserva();

      setSolicitudEditando(null);
      setMensajeEdicion('La solicitud se actualizó correctamente.');
    } catch (err) {
      setErrorEdicion(
        err.message || 'No se pudo actualizar la solicitud.'
      );
    } finally {
      setGuardandoEdicion(false);
    }
  }

  // Eliminar una solicitud manual.
  async function eliminarSolicitud(solicitud) {
    const confirmado = window.confirm(
      `¿Estás seguro de que querés eliminar la solicitud de "${solicitud.equipamiento_nombre}"?`
    );

    if (!confirmado) return;

    try {
      setSolicitudEliminando(solicitud.id_solicitud_por_equipo);
      setErrorEliminacion('');
      setMensajeEliminacion('');

      await eliminarSolicitudEquipamiento(
        reservaSeleccionada,
        solicitud.equipamiento
      );

      await recargarDatosReserva();

      if (
        solicitudEditando === solicitud.id_solicitud_por_equipo
      ) {
        cancelarEdicion();
      }

      setMensajeEliminacion('La solicitud se eliminó correctamente.');
    } catch (err) {
      setErrorEliminacion(
        err.message || 'No se pudo eliminar la solicitud.'
      );
    } finally {
      setSolicitudEliminando(null);
    }
  }

  return (
    <section className="panel solicitudes-equipos">
      <div className="panel-heading">
        <div>
          <h2>Solicitud de Equipos</h2>
          <p>Gestioná el equipamiento solicitado para cada reserva.</p>
        </div>
      </div>

      {/* Selección de reserva */}
      {cargando && <p>Cargando reservas...</p>}

      {error && <p className="error-message">{error}</p>}

      {!cargando && !error && reservas.length === 0 && (
        <p>No hay reservas pendientes o confirmadas.</p>
      )}

      {!cargando && reservas.length > 0 && (
        <div className="form-group">
          <label htmlFor="reserva-equipo">
            Seleccionar reserva
          </label>

          <select
            id="reserva-equipo"
            value={reservaSeleccionada}
            onChange={(event) =>
              setReservaSeleccionada(event.target.value)
            }
          >
            <option value="">Seleccioná una reserva</option>

            {reservas.map((reserva) => (
              <option
                key={reserva.id_reserva}
                value={reserva.id_reserva}
              >
                {reserva.actividad_nombre} —{' '}
                {formatearFecha(reserva.fecha_reserva)} —{' '}
                {reserva.estado}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Información de la reserva */}
      {reservaActual && (
        <div className="asociar-card">
          <h3>{reservaActual.actividad_nombre}</h3>

          <p>
            <strong>Fecha:</strong>{' '}
            {formatearFecha(reservaActual.fecha_reserva)}
          </p>

          <p>
            <strong>Horario:</strong>{' '}
            {reservaActual.horario_inicio} a{' '}
            {reservaActual.horario_fin}
          </p>

          <p>
            <strong>Estado:</strong> {reservaActual.estado}
          </p>

          <p>
            <strong>Aulas:</strong>{' '}
            {reservaActual.aulas?.length
              ? reservaActual.aulas
                  .map((aula) => aula.nombre)
                  .join(', ')
              : 'Sin aulas asignadas'}
          </p>
        </div>
      )}

      {/* Equipamiento disponible */}
      {reservaActual && (
        <div className="asociar-card">
          <h3>Equipamiento disponible</h3>

          {cargandoEquipamientos && (
            <p>Consultando equipamiento disponible...</p>
          )}

          {errorEquipamientos && (
            <p className="error-message">{errorEquipamientos}</p>
          )}

          {!cargandoEquipamientos &&
            !errorEquipamientos &&
            equipamientos.length === 0 && (
              <p>No hay equipamiento disponible para esta reserva.</p>
            )}

          {!cargandoEquipamientos &&
            !errorEquipamientos &&
            equipamientos.length > 0 && (
              <div className="asociar-tabla-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Equipo</th>
                      <th>Categoría</th>
                      <th>Aula</th>
                      <th>Total</th>
                      <th>Disponible</th>
                      <th>Trasladable</th>
                    </tr>
                  </thead>

                  <tbody>
                    {equipamientos.map((equipo) => (
                      <tr key={equipo.id_equipamiento}>
                        <td>{equipo.nombre}</td>
                        <td>{equipo.categoria}</td>
                        <td>{equipo.aula || 'Sin aula'}</td>
                        <td>{equipo.cantidad_total}</td>
                        <td>{equipo.cantidad_disponible}</td>
                        <td>{equipo.trasladable ? 'Sí' : 'No'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          {/* Formulario para crear solicitudes */}
          {!cargandoEquipamientos &&
            !errorEquipamientos &&
            equipamientos.some(
              (equipo) => equipo.cantidad_disponible > 0
            ) && (
              <form
                onSubmit={crearSolicitudEquipamiento}
                className="solicitud-formulario"
              >
                <h3>Solicitar equipamiento</h3>

                <div className="form-group">
                  <label htmlFor="equipo-seleccionado">
                    Equipo
                  </label>

                  <select
                    id="equipo-seleccionado"
                    value={equipoSeleccionado}
                    onChange={(event) =>
                      setEquipoSeleccionado(event.target.value)
                    }
                    required
                  >
                    <option value="">Seleccioná un equipo</option>

                    {equipamientos
                      .filter(
                        (equipo) => equipo.cantidad_disponible > 0
                      )
                      .map((equipo) => (
                        <option
                          key={equipo.id_equipamiento}
                          value={equipo.id_equipamiento}
                        >
                          {equipo.nombre} — Disponible:{' '}
                          {equipo.cantidad_disponible}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="cantidad-solicitada">
                    Cantidad solicitada
                  </label>

                  <input
                    id="cantidad-solicitada"
                    type="number"
                    min="1"
                    value={cantidadSolicitada}
                    onChange={(event) =>
                      setCantidadSolicitada(event.target.value)
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="cantidad-critica">
                    Cantidad crítica
                  </label>

                  <input
                    id="cantidad-critica"
                    type="number"
                    min="1"
                    value={cantidadCritica}
                    onChange={(event) =>
                      setCantidadCritica(event.target.value)
                    }
                    required
                  />
                </div>

                {errorSolicitud && (
                  <p className="error-message">{errorSolicitud}</p>
                )}

                {mensajeSolicitud && (
                  <p className="mensaje-exito">{mensajeSolicitud}</p>
                )}

                <button
                  type="submit"
                  disabled={enviandoSolicitud}
                >
                  {enviandoSolicitud
                    ? 'Enviando...'
                    : 'Crear solicitud'}
                </button>
              </form>
            )}
        </div>
      )}

      {/* Solicitudes registradas */}
      {reservaActual && (
        <div className="asociar-card">
          <h3>Solicitudes registradas</h3>

          {cargandoSolicitudes && (
            <p>Cargando solicitudes...</p>
          )}

          {errorSolicitudes && (
            <p className="error-message">{errorSolicitudes}</p>
          )}

          {errorEdicion && (
            <p className="error-message">{errorEdicion}</p>
          )}

          {mensajeEdicion && (
            <p className="mensaje-exito">{mensajeEdicion}</p>
          )}

          {errorEliminacion && (
            <p className="error-message">{errorEliminacion}</p>
          )}

          {mensajeEliminacion && (
            <p className="mensaje-exito">{mensajeEliminacion}</p>
          )}

          {!cargandoSolicitudes &&
            !errorSolicitudes &&
            solicitudesConEquipamiento.length === 0 && (
              <p>
                Esta reserva todavía no tiene solicitudes de equipamiento.
              </p>
            )}

          {!cargandoSolicitudes &&
            !errorSolicitudes &&
            solicitudesConEquipamiento.length > 0 && (
              <div className="asociar-tabla-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Equipo</th>
                      <th>Solicitada</th>
                      <th>Reservada</th>
                      <th>Cantidad crítica</th>
                      <th>Asignación</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {solicitudesConEquipamiento.map((solicitud) => {
                      const editando =
                        solicitudEditando ===
                        solicitud.id_solicitud_por_equipo;

                      const esAutomatica =
                        solicitud.asignacion_automatica;

                      const eliminando =
                        solicitudEliminando ===
                        solicitud.id_solicitud_por_equipo;

                      return (
                        <tr key={solicitud.id_solicitud_por_equipo}>
                          <td>{solicitud.equipamiento_nombre}</td>

                          <td>
                            {editando ? (
                              <input
                                type="number"
                                min="1"
                                value={cantidadEditada}
                                onChange={(event) =>
                                  setCantidadEditada(event.target.value)
                                }
                              />
                            ) : (
                              solicitud.cantidad_solicitada
                            )}
                          </td>

                          <td>
                            {solicitud.cantidad_reservada ?? 'Sin asignar'}
                          </td>

                          <td>
                            {editando ? (
                              <input
                                type="number"
                                min="1"
                                value={cantidadCriticaEditada}
                                onChange={(event) =>
                                  setCantidadCriticaEditada(
                                    event.target.value
                                  )
                                }
                              />
                            ) : (
                              solicitud.cantidad_critica
                            )}
                          </td>

                          <td>
                            {esAutomatica ? 'Automática' : 'Manual'}
                          </td>

                          <td>
                            {esAutomatica ? (
                              <span>No editable</span>
                            ) : editando ? (
                              <div className="acciones-solicitud">
                                <button
                                  type="button"
                                  onClick={() =>
                                    guardarEdicion(solicitud)
                                  }
                                  disabled={guardandoEdicion}
                                >
                                  {guardandoEdicion
                                    ? 'Guardando...'
                                    : 'Guardar'}
                                </button>

                                <button
                                  type="button"
                                  onClick={cancelarEdicion}
                                  disabled={guardandoEdicion}
                                >
                                  Cancelar
                                </button>
                              </div>
                            ) : (
                              <div className="acciones-solicitud">
                                <button
                                  type="button"
                                  onClick={() => iniciarEdicion(solicitud)}
                                  disabled={
                                    guardandoEdicion ||
                                    solicitudEliminando !== null
                                  }
                                >
                                  Editar
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    eliminarSolicitud(solicitud)
                                  }
                                  disabled={
                                    eliminando ||
                                    guardandoEdicion ||
                                    solicitudEliminando !== null
                                  }
                                >
                                  {eliminando
                                    ? 'Eliminando...'
                                    : 'Eliminar'}
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
        </div>
      )}
    </section>
  );
}
