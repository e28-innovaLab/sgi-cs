import './Participantes.css';
import { useEffect, useState } from 'react';
import { useStore } from '../store.jsx';
import {
  listarParticipantes,
  crearParticipante,
  actualizarParticipante,
  eliminarParticipante,
} from '../api/participantes';

const FORMULARIO_INICIAL = {
  nombres: '',
  apellidos: '',
  tipo_documento: '',
  numero_documento: '',
  fecha_nacimiento: '',
  genero: '',
  nacionalidad: '',
  domicilio: '',
  lugar_residencia: '',
  mail: '',
  celular: '',
  institucion: '',
};

const NACIONALIDADES = [
  ['Afganistán', 'Afgana'],
  ['Albania', 'Albanesa'],
  ['Alemania', 'Alemana'],
  ['Andorra', 'Andorrana'],
  ['Angola', 'Angoleña'],
  ['Arabia Saudita', 'Saudí'],
  ['Argelia', 'Argelina'],
  ['Argentina', 'Argentina'],
  ['Armenia', 'Armenia'],
  ['Australia', 'Australiana'],
  ['Austria', 'Austriaca'],
  ['Azerbaiyán', 'Azerbaiyana'],
  ['Bahamas', 'Bahameña'],
  ['Bangladés', 'Bangladesí'],
  ['Barbados', 'Barbadense'],
  ['Bélgica', 'Belga'],
  ['Belice', 'Beliceña'],
  ['Benín', 'Beninesa'],
  ['Bielorrusia', 'Bielorrusa'],
  ['Bolivia', 'Boliviana'],
  ['Bosnia y Herzegovina', 'Bosnia'],
  ['Botsuana', 'Botsuana'],
  ['Brasil', 'Brasileña'],
  ['Bulgaria', 'Búlgara'],
  ['Cabo Verde', 'Caboverdiana'],
  ['Camboya', 'Camboyana'],
  ['Camerún', 'Camerunesa'],
  ['Canadá', 'Canadiense'],
  ['Catar', 'Catarí'],
  ['Chile', 'Chilena'],
  ['China', 'China'],
  ['Chipre', 'Chipriota'],
  ['Colombia', 'Colombiana'],
  ['Corea del Norte', 'Norcoreana'],
  ['Corea del Sur', 'Surcoreana'],
  ['Costa Rica', 'Costarricense'],
  ['Croacia', 'Croata'],
  ['Cuba', 'Cubana'],
  ['Dinamarca', 'Danesa'],
  ['Ecuador', 'Ecuatoriana'],
  ['Egipto', 'Egipcia'],
  ['El Salvador', 'Salvadoreña'],
  ['Emiratos Árabes Unidos', 'Emiratí'],
  ['Eslovaquia', 'Eslovaca'],
  ['Eslovenia', 'Eslovena'],
  ['España', 'Española'],
  ['Estados Unidos', 'Estadounidense'],
  ['Estonia', 'Estonia'],
  ['Etiopía', 'Etíope'],
  ['Filipinas', 'Filipina'],
  ['Finlandia', 'Finlandesa'],
  ['Fiyi', 'Fiyiana'],
  ['Francia', 'Francesa'],
  ['Georgia', 'Georgiana'],
  ['Ghana', 'Ghanesa'],
  ['Grecia', 'Griega'],
  ['Guatemala', 'Guatemalteca'],
  ['Guyana', 'Guyanesa'],
  ['Haití', 'Haitiana'],
  ['Honduras', 'Hondureña'],
  ['Hungría', 'Húngara'],
  ['India', 'India'],
  ['Indonesia', 'Indonesia'],
  ['Irak', 'Iraquí'],
  ['Irán', 'Iraní'],
  ['Irlanda', 'Irlandesa'],
  ['Islandia', 'Islandesa'],
  ['Israel', 'Israelí'],
  ['Italia', 'Italiana'],
  ['Jamaica', 'Jamaicana'],
  ['Japón', 'Japonesa'],
  ['Jordania', 'Jordana'],
  ['Kazajistán', 'Kazaja'],
  ['Kenia', 'Keniana'],
  ['Kirguistán', 'Kirguisa'],
  ['Kuwait', 'Kuwaití'],
  ['Laos', 'Laosiana'],
  ['Letonia', 'Letona'],
  ['Líbano', 'Libanesa'],
  ['Libia', 'Libia'],
  ['Lituania', 'Lituana'],
  ['Luxemburgo', 'Luxemburguesa'],
  ['Madagascar', 'Malgache'],
  ['Malasia', 'Malasia'],
  ['Maldivas', 'Maldiva'],
  ['Malí', 'Maliense'],
  ['Malta', 'Maltesa'],
  ['Marruecos', 'Marroquí'],
  ['Mauricio', 'Mauriciana'],
  ['México', 'Mexicana'],
  ['Moldavia', 'Moldava'],
  ['Mónaco', 'Monegasca'],
  ['Mongolia', 'Mongola'],
  ['Montenegro', 'Montenegrina'],
  ['Mozambique', 'Mozambiqueña'],
  ['Myanmar', 'Birmana'],
  ['Namibia', 'Namibia'],
  ['Nepal', 'Nepalí'],
  ['Nicaragua', 'Nicaragüense'],
  ['Nigeria', 'Nigeriana'],
  ['Noruega', 'Noruega'],
  ['Nueva Zelanda', 'Neozelandesa'],
  ['Países Bajos', 'Neerlandesa'],
  ['Pakistán', 'Pakistaní'],
  ['Palestina', 'Palestina'],
  ['Panamá', 'Panameña'],
  ['Papúa Nueva Guinea', 'Papúa'],
  ['Paraguay', 'Paraguaya'],
  ['Perú', 'Peruana'],
  ['Polonia', 'Polaca'],
  ['Portugal', 'Portuguesa'],
  ['Reino Unido', 'Británica'],
  ['República Checa', 'Checa'],
  ['República Dominicana', 'Dominicana'],
  ['Rumania', 'Rumana'],
  ['Rusia', 'Rusa'],
  ['Senegal', 'Senegalesa'],
  ['Serbia', 'Serbia'],
  ['Singapur', 'Singapurense'],
  ['Siria', 'Siria'],
  ['Somalia', 'Somalí'],
  ['Sudáfrica', 'Sudafricana'],
  ['Sudán', 'Sudanesa'],
  ['Suecia', 'Sueca'],
  ['Suiza', 'Suiza'],
  ['Tailandia', 'Tailandesa'],
  ['Taiwán', 'Taiwanesa'],
  ['Tanzania', 'Tanzana'],
  ['Túnez', 'Tunecina'],
  ['Turquía', 'Turca'],
  ['Ucrania', 'Ucraniana'],
  ['Uganda', 'Ugandesa'],
  ['Uruguay', 'Uruguaya'],
  ['Uzbekistán', 'Uzbeka'],
  ['Venezuela', 'Venezolana'],
  ['Vietnam', 'Vietnamita'],
  ['Yemen', 'Yemení'],
  ['Zambia', 'Zambiana'],
  ['Zimbabue', 'Zimbabuense'],
  ['Otra', 'Otra'],
];

function Participantes() {
  const { state } = useStore();

  const usuario = state.sesion;
  const rol = usuario?.rol?.nombre;

  const esAdministrador = rol === 'ADMIN';
  const esSolicitante = rol === 'SOLICITANTE';

  const [participantes, setParticipantes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [participanteEditando, setParticipanteEditando] = useState(null);
  const [nuevoParticipante, setNuevoParticipante] = useState(FORMULARIO_INICIAL);

  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(null);

  const [errorFormulario, setErrorFormulario] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');

  function actualizarCampo(event) {
    const { name, value } = event.target;

    setNuevoParticipante((participante) => ({
      ...participante,
      [name]: value,
    }));
  }

  function puedeModificar(participante) {
    if (esAdministrador) return true;

    return (
      esSolicitante &&
      participante.creado_por === usuario?.id_usuario
    );
  }

  async function cargarParticipantes() {
    try {
      setCargando(true);
      setError('');

      const respuesta = await listarParticipantes();

      setParticipantes(
        Array.isArray(respuesta)
          ? respuesta
          : respuesta.results || []
      );
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los participantes.');
    } finally {
      setCargando(false);
    }
  }

  function cancelarFormulario() {
    setMostrarFormulario(false);
    setParticipanteEditando(null);
    setNuevoParticipante(FORMULARIO_INICIAL);
    setErrorFormulario('');
    setMensajeExito('');
  }

  function editarParticipante(participante) {
    setParticipanteEditando(participante);

    setNuevoParticipante({
      nombres: participante.nombres || '',
      apellidos: participante.apellidos || '',
      tipo_documento: participante.tipo_documento || '',
      numero_documento: participante.numero_documento || '',
      fecha_nacimiento: participante.fecha_nacimiento || '',
      genero: participante.genero || '',
      nacionalidad: participante.nacionalidad || '',
      domicilio: participante.domicilio || '',
      lugar_residencia: participante.lugar_residencia || '',
      mail: participante.mail || '',
      celular: participante.celular || '',
      institucion: participante.institucion || '',
    });

    setErrorFormulario('');
    setMensajeExito('');
    setMostrarFormulario(true);
  }

  async function guardarParticipante(event) {
    event.preventDefault();

    try {
      setGuardando(true);
      setErrorFormulario('');
      setMensajeExito('');

      const datos = { ...nuevoParticipante };

      // Los campos opcionales vacíos se envían como null.
      ['genero', 'domicilio', 'institucion'].forEach((campo) => {
        if (!datos[campo]) {
          datos[campo] = null;
        }
      });

      if (participanteEditando) {
        await actualizarParticipante(
          participanteEditando.id_participante,
          datos
        );
      } else {
        await crearParticipante(datos);
      }

      await cargarParticipantes();

      setMostrarFormulario(false);
      setParticipanteEditando(null);
      setNuevoParticipante(FORMULARIO_INICIAL);

      setMensajeExito(
        participanteEditando
          ? 'Participante actualizado correctamente.'
          : 'Participante registrado correctamente.'
      );
    } catch (err) {
      setErrorFormulario(
        err.message || 'No se pudo guardar el participante.'
      );
    } finally {
      setGuardando(false);
    }
  }

  async function borrarParticipante(participante) {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar al participante ${participante.nombres} ${participante.apellidos}?`
    );

    if (!confirmar) return;

    try {
      setEliminando(participante.id_participante);
      setErrorFormulario('');
      setMensajeExito('');

      await eliminarParticipante(participante.id_participante);

      await cargarParticipantes();

      setMensajeExito('Participante eliminado correctamente.');
    } catch (err) {
      setErrorFormulario(
        err.message || 'No se pudo eliminar el participante.'
      );
    } finally {
      setEliminando(null);
    }
  }

  useEffect(() => {
    cargarParticipantes();
  }, []);

  return (
    <div className="usuarios-page">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Participantes</h3>
            <p>Administración de las personas registradas en el sistema.</p>
          </div>

          {esAdministrador || esSolicitante ? (
            <button
              type="button"
              className="btn-primary"
              disabled={guardando}
              onClick={() => {
                if (mostrarFormulario) {
                  cancelarFormulario();
                } else {
                  setParticipanteEditando(null);
                  setNuevoParticipante(FORMULARIO_INICIAL);
                  setErrorFormulario('');
                  setMensajeExito('');
                  setMostrarFormulario(true);
                }
              }}
            >
              {mostrarFormulario ? 'Cancelar' : '+ Nuevo participante'}
            </button>
          ) : null}
        </div>

        {mensajeExito && (
          <p className="activity-success">{mensajeExito}</p>
        )}

        {errorFormulario && (
          <p className="activity-error">{errorFormulario}</p>
        )}

        {mostrarFormulario && (
          <div className="form-panel usuarios-form">
            <h4>
              {participanteEditando
                ? 'Editar participante'
                : 'Registrar nuevo participante'}
            </h4>

            <p>
              Completá los datos personales y de contacto del participante.
            </p>

            <form onSubmit={guardarParticipante}>
              <div className="usuarios-fields">
                <div className="form-group">
                  <label htmlFor="nombres">Nombres</label>
                  <input
                    id="nombres"
                    name="nombres"
                    type="text"
                    value={nuevoParticipante.nombres}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="apellidos">Apellidos</label>
                  <input
                    id="apellidos"
                    name="apellidos"
                    type="text"
                    value={nuevoParticipante.apellidos}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="tipo_documento">Tipo de documento</label>
                  <select
                    id="tipo_documento"
                    name="tipo_documento"
                    value={nuevoParticipante.tipo_documento}
                    onChange={actualizarCampo}
                    required
                  >
                    <option value="">Seleccionar tipo</option>
                    <option value="DNI">DNI</option>
                    <option value="LE">LE</option>
                    <option value="LC">LC</option>
                    <option value="CI">CI</option>
                    <option value="PASAPORTE">Pasaporte</option>
                    <option value="OTRO">Otro</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="numero_documento">Número de documento</label>
                  <input
                    id="numero_documento"
                    name="numero_documento"
                    type="text"
                    value={nuevoParticipante.numero_documento}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="fecha_nacimiento">Fecha de nacimiento</label>
                  <input
                    id="fecha_nacimiento"
                    name="fecha_nacimiento"
                    type="date"
                    value={nuevoParticipante.fecha_nacimiento}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="genero">Género</label>
                  <select
                    id="genero"
                    name="genero"
                    value={nuevoParticipante.genero}
                    onChange={actualizarCampo}
                  >
                    <option value="">Sin especificar</option>
                    <option value="FEMENINO">Femenino</option>
                    <option value="MASCULINO">Masculino</option>
                    <option value="OTRO">Otro</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="nacionalidad">Nacionalidad</label>
                  <select
                    id="nacionalidad"
                    name="nacionalidad"
                    value={nuevoParticipante.nacionalidad}
                    onChange={actualizarCampo}
                    required
                  >
                    <option value="">Seleccionar nacionalidad</option>

                    {NACIONALIDADES.map(([valor, etiqueta]) => (
                      <option key={valor} value={valor}>
                        {etiqueta}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="domicilio">Domicilio</label>
                  <input
                    id="domicilio"
                    name="domicilio"
                    type="text"
                    value={nuevoParticipante.domicilio}
                    onChange={actualizarCampo}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="lugar_residencia">Lugar de residencia</label>
                  <select
                    id="lugar_residencia"
                    name="lugar_residencia"
                    value={nuevoParticipante.lugar_residencia}
                    onChange={actualizarCampo}
                    required
                  >
                    <option value="">Seleccionar residencia</option>
                    <option value="CABA">CABA</option>
                    <option value="PROVINCIA_BA">Provincia de Buenos Aires</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="mail">Correo electrónico</label>
                  <input
                    id="mail"
                    name="mail"
                    type="email"
                    value={nuevoParticipante.mail}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="celular">Celular</label>
                  <input
                    id="celular"
                    name="celular"
                    type="tel"
                    value={nuevoParticipante.celular}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="institucion">Institución</label>
                  <input
                    id="institucion"
                    name="institucion"
                    type="text"
                    value={nuevoParticipante.institucion}
                    onChange={actualizarCampo}
                  />
                </div>
              </div>

              {errorFormulario && (
                <p className="activity-error">{errorFormulario}</p>
              )}

              <div className="usuarios-form-actions">
                <button
                  type="button"
                  className="usuarios-cancel-button"
                  onClick={cancelarFormulario}
                  disabled={guardando}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="usuarios-submit-button"
                  disabled={guardando}
                >
                  {guardando
                    ? 'Guardando...'
                    : participanteEditando
                      ? 'Guardar cambios'
                      : 'Registrar participante'}
                </button>
              </div>
            </form>
          </div>
        )}

        {cargando && <p>Cargando participantes...</p>}

        {error && <p className="activity-error">{error}</p>}

        {!cargando && !error && (
          <div className="participantes-table-container">
            <table className="participantes-table">
              <thead>
                <tr>
                  <th>Nombre y apellido</th>
                  <th>Documento</th>
                  <th>Fecha nacimiento</th>
                  <th>Nacionalidad</th>
                  <th>Correo</th>
                  <th>Celular</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {participantes.length === 0 ? (
                  <tr>
                    <td colSpan="7">
                      No hay participantes registrados.
                    </td>
                  </tr>
                ) : (
                  participantes.map((participante) => (
                    <tr key={participante.id_participante}>
                      <td>
                        {participante.nombres} {participante.apellidos}
                      </td>

                      <td>
                        {participante.tipo_documento} {participante.numero_documento}
                      </td>

                      <td>{participante.fecha_nacimiento}</td>

                      <td>{participante.nacionalidad}</td>

                      <td className='participantes-correo'>{participante.mail}</td>

                      <td>{participante.celular}</td>

                      <td>
                        {puedeModificar(participante) ? (
                          <div className="participantes-row-actions">
                            <button
                              type="button"
                              className="activity-edit-button"
                              onClick={() => editarParticipante(participante)}
                            >
                              Editar
                            </button>

                            <button
                              type="button"
                              className="usuarios-disable-button"
                              onClick={() => borrarParticipante(participante)}
                              disabled={
                                eliminando === participante.id_participante
                              }
                            >
                              {eliminando === participante.id_participante
                                ? 'Eliminando...'
                                : 'Eliminar'}
                            </button>
                          </div>
                        ) : (
                          <span>Solo consulta</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Participantes;
