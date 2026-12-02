import { useEffect, useState } from 'react';
import { listarUsuarios, crearUsuario, actualizarUsuario } from '../api/usuarios';
import { listarRoles } from '../api/roles';

const FORMULARIO_INICIAL = {
  username: '',
  first_name: '',
  last_name: '',
  email: '',
  tipo_documento: '',
  numero_documento: '',
  rol: '',
  password: '',
};

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nuevoUsuario, setNuevoUsuario] = useState(FORMULARIO_INICIAL);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [cambiandoEstado, setCambiandoEstado] = useState(null);

  function actualizarCampo(event) {
    const { name, value } = event.target;

    setNuevoUsuario((usuario) => ({
      ...usuario,
      [name]: value,
    }));
  }

  function cancelarFormulario() {
    setMostrarFormulario(false);
    setUsuarioEditando(null);
    setErrorFormulario('');
    setMensajeExito('');
    setNuevoUsuario(FORMULARIO_INICIAL);
  }

  function editarUsuario(usuario) {
    setUsuarioEditando(usuario);

    setNuevoUsuario({
      username: usuario.username || '',
      first_name: usuario.first_name || '',
      last_name: usuario.last_name || '',
      email: usuario.email || '',
      tipo_documento: usuario.tipo_documento || '',
      numero_documento: usuario.numero_documento || '',
      rol: String(usuario.rol || ''),
      password: '',
    });

    setErrorFormulario('');
    setMensajeExito('');
    setMostrarFormulario(true);
  }

  async function cambiarEstadoUsuario(usuario) {
    const nuevoEstado = !usuario.is_active;

    try {
      setCambiandoEstado(usuario.id_usuario);
      setErrorFormulario('');
      setMensajeExito('');

      await actualizarUsuario(usuario.id_usuario, {
        is_active: nuevoEstado,
      });

      const respuesta = await listarUsuarios();

      setUsuarios(
        Array.isArray(respuesta)
          ? respuesta
          : respuesta.results || []
      );

      setMensajeExito(
        nuevoEstado
          ? 'Usuario activado correctamente.'
          : 'Usuario desactivado correctamente.'
      );
    } catch (err) {
      setErrorFormulario(
        err.message || 'No se pudo modificar el estado del usuario.'
      );
    } finally {
      setCambiandoEstado(null);
    }
  }

  async function guardarUsuario(event) {
    event.preventDefault();

    try {
      setGuardando(true);
      setErrorFormulario('');
      setMensajeExito('');

      const datos = {
        ...nuevoUsuario,
        rol: Number(nuevoUsuario.rol),
      };

      // Si estamos editando y no ingresamos una contraseña nueva,
      // no enviamos ese campo para conservar la contraseña actual.
      if (usuarioEditando && !datos.password) {
        delete datos.password;
      }

      if (usuarioEditando) {
        await actualizarUsuario(usuarioEditando.id_usuario, datos);
      } else {
        await crearUsuario(datos);
      }

      const respuesta = await listarUsuarios();

      setUsuarios(
        Array.isArray(respuesta)
          ? respuesta
          : respuesta.results || []
      );

      setNuevoUsuario(FORMULARIO_INICIAL);
      setUsuarioEditando(null);
      setMostrarFormulario(false);
      setMensajeExito(
        usuarioEditando
          ? 'Usuario actualizado correctamente.'
          : 'Usuario registrado correctamente.'
      );
    } catch (err) {
      setErrorFormulario(
        err.message || 'No se pudo guardar el usuario.'
      );
    } finally {
      setGuardando(false);
    }
  }

  useEffect(() => {
    async function cargarUsuarios() {
      try {
        setCargando(true);
        setError('');

        const [respuestaUsuarios, respuestaRoles] = await Promise.all([
          listarUsuarios(),
          listarRoles(),
        ]);

        setUsuarios(
          Array.isArray(respuestaUsuarios)
            ? respuestaUsuarios
            : respuestaUsuarios.results || []
        );

        setRoles(
          Array.isArray(respuestaRoles)
            ? respuestaRoles
            : respuestaRoles.results || []
        );
      } catch (err) {
        setError(err.message || 'No se pudieron cargar los usuarios.');
      } finally {
        setCargando(false);
      }
    }

    cargarUsuarios();
  }, []);

  return (
    <div className="usuarios-page">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Usuarios</h3>
            <p>Administración de los usuarios del sistema.</p>
          </div>

          <button
            type="button"
            className="btn-primary"
            disabled={guardando}
            onClick={() => {
              if (mostrarFormulario) {
                cancelarFormulario();
              } else {
                setUsuarioEditando(null);
                setNuevoUsuario(FORMULARIO_INICIAL);
                setErrorFormulario('');
                setMensajeExito('');
                setMostrarFormulario(true);
              }
            }}
          >
            {mostrarFormulario ? 'Cancelar' : '+ Nuevo usuario'}
          </button>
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
              {usuarioEditando ? 'Editar usuario' : 'Registrar nuevo usuario'}
            </h4>

            <p>
              {usuarioEditando
                ? 'Modificá los datos del usuario seleccionado.'
                : 'Completá los datos para dar de alta un usuario en el sistema.'}
            </p>

            <form onSubmit={guardarUsuario}>
              <div className="usuarios-fields">
                <div className="form-group">
                  <label htmlFor="username">Nombre de usuario</label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    value={nuevoUsuario.username}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="first_name">Nombres</label>
                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    value={nuevoUsuario.first_name}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="last_name">Apellidos</label>
                  <input
                    id="last_name"
                    name="last_name"
                    type="text"
                    value={nuevoUsuario.last_name}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Correo electrónico</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={nuevoUsuario.email}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="tipo_documento">Tipo de documento</label>
                  <input
                    id="tipo_documento"
                    name="tipo_documento"
                    type="text"
                    value={nuevoUsuario.tipo_documento}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="numero_documento">Número de documento</label>
                  <input
                    id="numero_documento"
                    name="numero_documento"
                    type="text"
                    value={nuevoUsuario.numero_documento}
                    onChange={actualizarCampo}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="rol">Rol</label>
                  <select
                    id="rol"
                    name="rol"
                    value={nuevoUsuario.rol}
                    onChange={actualizarCampo}
                    required
                  >
                    <option value="">Seleccionar rol</option>

                    {roles.map((rol) => (
                      <option key={rol.id_rol} value={rol.id_rol}>
                        {rol.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="password">Contraseña</label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    value={nuevoUsuario.password}
                    onChange={actualizarCampo}
                    required={!usuarioEditando}
                  />
                </div>
              </div>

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
                    : usuarioEditando
                      ? 'Guardar cambios'
                      : 'Registrar usuario'}
                </button>
              </div>
            </form>
          </div>
        )}

        {cargando && <p>Cargando usuarios...</p>}

        {error && <p className="activity-error">{error}</p>}

        {!cargando && !error && (
          <div className="usuarios-table-container">
            <table className="usuarios-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Nombre y apellido</th>
                  <th>Correo</th>
                  <th>Documento</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {usuarios.length === 0 ? (
                  <tr>
                    <td colSpan="7">
                      No hay usuarios registrados.
                    </td>
                  </tr>
                ) : (
                  usuarios.map((usuario) => (
                    <tr key={usuario.id_usuario}>
                      <td>{usuario.username}</td>

                      <td>
                        {usuario.first_name} {usuario.last_name}
                      </td>

                      <td>{usuario.email}</td>

                      <td>
                        {usuario.tipo_documento?.toUpperCase()}{' '}
                        {usuario.numero_documento}
                      </td>

                      <td>
                        {roles.find((rol) => rol.id_rol === usuario.rol)?.nombre || 'Sin rol'}
                      </td>

                      <td>
                        {usuario.is_active ? 'Activo' : 'Inactivo'}
                      </td>

                      <td>
                        <div className="usuarios-row-actions">
                          <button
                            type="button"
                            className="activity-edit-button"
                            onClick={() => editarUsuario(usuario)}
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            className={
                              usuario.is_active
                                ? 'usuarios-disable-button'
                                : 'usuarios-enable-button'
                            }
                            onClick={() => cambiarEstadoUsuario(usuario)}
                            disabled={
                              cambiandoEstado === usuario.id_usuario ||
                              usuarioEditando?.id_usuario === usuario.id_usuario
                            }
                          >
                            {cambiandoEstado === usuario.id_usuario
                              ? 'Guardando...'
                              : usuario.is_active
                                ? 'Desactivar'
                                : 'Activar'}
                          </button>
                        </div>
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

export default Usuarios;