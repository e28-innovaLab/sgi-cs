import { useEffect, useState } from 'react';
import { listarEstadosReservas } from '../api/reservas.js';

const DESCRIPCIONES = {
  Pendiente: 'La reserva está pendiente de resolución.',
  Confirmada: 'La reserva fue confirmada.',
  Cancelada: 'La reserva fue cancelada.',
  Rechazada: 'La solicitud de reserva fue rechazada.',
  Finalizada: 'La reserva ya finalizó.',
};

export default function EstadosReserva() {
  const [estados, setEstados] = useState(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    listarEstadosReservas({ signal: controller.signal })
      .then(datos => {
        if (!controller.signal.aborted) {
          setEstados(datos);
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      });

    return () => controller.abort();
  }, [intento]);

  return (
    <section className="panel" aria-labelledby="estados-reserva-titulo">
      <div className="panel-heading">
        <div>
          <h3 id="estados-reserva-titulo">Estados de reserva</h3>
          <p>Consultá los estados disponibles en el sistema.</p>
        </div>
      </div>

      {error && (
        <div className="catalogo-estado-error" role="alert">
          <p>No se pudieron cargar los estados. {error}</p>
          <button
            className="catalogo-boton"
            onClick={() => {
              setError('');
              setEstados(null);
              setIntento(i => i + 1);
            }}
          >
            Reintentar
          </button>
        </div>
      )}

      {!estados && !error && (
        <p role="status">Cargando estados de reserva…</p>
      )}

      {estados?.length === 0 && (
        <p>No hay estados de reserva registrados.</p>
      )}

      {estados?.length > 0 && (
        <div className="categorias-tabla-wrapper">
          <table className="categorias-tabla">
            <thead>
              <tr>
                <th>ID</th>
                <th>Estado</th>
                <th>Descripción</th>
              </tr>
            </thead>
            <tbody>
              {estados.map(estado => (
                <tr key={estado.id_estado_reserva}>
                  <td>{estado.id_estado_reserva}</td>
                  <td>{estado.estado}</td>
                  <td>
                    {DESCRIPCIONES[estado.estado] ?? 'Estado de reserva registrado en el sistema.'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
