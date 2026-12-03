function Reservas({
  rolUsuario,
  actividadesDisponibles,
  cargandoActividades,
  errorActividades,
  reservasRegistradas,
  cargandoReservas,
  errorReservas,
  reservaEditando,
  formularioReservaRef,
  mensaje,
  setMensaje,
  iniciarEdicionReserva,
  manejarEliminarReserva,
  manejarCambioEstadoReserva,
  manejarActualizarEstados,
  agregarPedido,
  setReservaEditando,
  recargarReservas,
}) {
  return (
    <>
      <section className="panel form-panel">
        <div className="panel-heading">
          <div>
            <h3>
              {reservaEditando !== null
                ? 'Editar reserva'
                : 'Nueva solicitud de espacio'}
            </h3>

            <p>
              {reservaEditando !== null
                ? 'Modificá los datos de la reserva seleccionada.'
                : 'Completá los datos para registrar un pedido.'}
            </p>
          </div>
        </div>

        <form
          ref={formularioReservaRef}
          className="resource-form reservation-form"
          onSubmit={agregarPedido}
        >
          <div className="form-group">
            <label htmlFor="reserva-actividad">Actividad</label>

            <select
              id="reserva-actividad"
              name="actividad"
              required
              disabled={
                cargandoActividades || actividadesDisponibles.length === 0
              }
            >
              <option value="">
                {cargandoActividades
                  ? 'Cargando actividades...'
                  : 'Seleccioná una actividad'}
              </option>

              {actividadesDisponibles.map(actividad => (
                <option
                  key={actividad.id_actividad}
                  value={actividad.id_actividad}
                >
                  {actividad.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reserva-fecha">Fecha de reserva</label>
            <input
              id="reserva-fecha"
              name="fecha"
              type="date"
              min={new Date().toLocaleDateString('en-CA')}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reserva-inicio">Hora de inicio</label>
            <select id="reserva-inicio" name="ini" required>
              <option value="">Seleccioná una hora</option>

              {Array.from({ length: 13 }, (_, i) => i + 8).map(hora => (
                <option
                  key={hora}
                  value={`${String(hora).padStart(2, '0')}:00`}
                >
                  {String(hora).padStart(2, '0')}:00
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reserva-fin">Hora de finalización</label>
            <select id="reserva-fin" name="fin" required>
              <option value="">Seleccioná una hora</option>

              {Array.from({ length: 13 }, (_, i) => i + 8).map(hora => (
                <option
                  key={hora}
                  value={`${String(hora).padStart(2, '0')}:00`}
                >
                  {String(hora).padStart(2, '0')}:00
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reserva-detalle">Detalle</label>
            <textarea
              id="reserva-detalle"
              name="detalle"
              placeholder="Descripción adicional de la reserva"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reserva-codigo">Código de reunión</label>
            <input
              id="reserva-codigo"
              name="cod_reunion"
              type="text"
              placeholder="Opcional"
            />
          </div>

          <div className="resource-form-actions">
            <button type="submit">
              {reservaEditando !== null
                ? 'Guardar cambios'
                : 'Registrar pedido'}
            </button>

            {reservaEditando !== null && (
              <button
                type="button"
                onClick={() => {
                  formularioReservaRef.current.reset();
                  setReservaEditando(null);
                  setMensaje('');
                }}
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>

        {mensaje && (
          <p className="reservation-message" role="status">
            {mensaje}
          </p>
        )}

        {errorActividades && (
          <p className="reservation-message" role="alert">
            Error al cargar actividades: {errorActividades}
          </p>
        )}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Solicitudes registradas</h3>
            <p>
              {cargandoReservas
                ? 'Cargando reservas...'
                : errorReservas
                  ? 'No se pudo obtener el total de reservas'
                  : `${reservasRegistradas.length} reservas en el sistema`}
            </p>
          </div>

          {rolUsuario === 'ADMIN' && (
            <button
              type="button"
              className="activity-status-button"
              onClick={manejarActualizarEstados}
            >
              Actualizar estados
            </button>
          )}
        </div>       
        <div className="pedidos-table-wrapper">
          <table className="pedidos-table">
            <thead>
              <tr>
                <th>Actividad</th>
                <th>Fecha</th>
                <th>Horario</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {cargandoReservas ? (
                <tr>
                  <td colSpan="5">Cargando reservas...</td>
                </tr>
              ) : errorReservas ? (
                <tr>
                  <td colSpan="5">{errorReservas}</td>
                </tr>
              ) : reservasRegistradas.length === 0 ? (
                <tr>
                  <td colSpan="5">No hay reservas registradas.</td>
                </tr>
              ) : (
                reservasRegistradas.map(reserva => (
                  <tr key={reserva.id_reserva}>
                    <td>
                      <strong>{reserva.actividad_nombre}</strong>
                    </td>

                    <td>
                      {reserva.fecha_reserva
                        ? new Date(
                            reserva.fecha_reserva + 'T12:00:00'
                          ).toLocaleDateString('es-AR')
                        : '-'}
                    </td>

                    <td>
                      {reserva.horario_inicio} - {reserva.horario_fin}
                    </td>

                    <td>{reserva.estado}</td>

                    <td>
                      <div className="activity-card-actions">
                        {rolUsuario === 'ADMIN' && reserva.estado === 'Pendiente' && (
                          <>
                            <button
                              type="button"
                              className="activity-status-button"
                              onClick={() => manejarCambioEstadoReserva(reserva, 'confirmar')}
                            >
                              Confirmar
                            </button>

                            <button
                              type="button"
                              className="activity-status-button"
                              onClick={() => manejarCambioEstadoReserva(reserva, 'rechazar')}
                            >
                              Rechazar
                            </button>

                            <button
                              type="button"
                              className="activity-status-button"
                              onClick={() => manejarCambioEstadoReserva(reserva, 'cancelar')}
                            >
                              Cancelar
                            </button>
                          </>
                        )}

                        {rolUsuario === 'ADMIN' && reserva.estado === 'Confirmada' && (
                          <>
                            <button
                              type="button"
                              className="activity-status-button"
                              onClick={() => manejarCambioEstadoReserva(reserva, 'finalizar')}
                            >
                              Finalizar
                            </button>

                            <button
                              type="button"
                              className="activity-status-button"
                              onClick={() => manejarCambioEstadoReserva(reserva, 'cancelar')}
                            >
                              Cancelar
                            </button>
                          </>
                        )}

                        {rolUsuario === 'SOLICITANTE' && reserva.estado === 'Pendiente' && (
                          <button
                            type="button"
                            className="activity-status-button"
                            onClick={() => manejarCambioEstadoReserva(reserva, 'cancelar')}
                          >
                            Cancelar
                          </button>
                        )}

                        <button
                          type="button"
                          className="activity-edit-button"
                          onClick={() => iniciarEdicionReserva(reserva)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className="activity-delete-button"
                          onClick={() => manejarEliminarReserva(reserva)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default Reservas;
