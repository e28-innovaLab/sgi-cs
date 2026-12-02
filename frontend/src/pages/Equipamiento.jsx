import { useEffect, useState } from 'react';
import {
  actualizarEquipamiento,
  crearEquipamiento,
  eliminarEquipamiento,
  listarCategorias,
  listarEquipamientos,
} from '../api/equipamiento.js';
import { listarEspacios } from '../api/espacios.js';
import CatalogoDialog from '../components/CatalogoDialog.jsx';
import './catalogos.css';

const ESTADOS = {
  DISPONIBLE: 'Disponible',
  MANTENIMIENTO: 'En mantenimiento',
  FUERA_SERVICIO: 'Fuera de servicio',
};

function FormularioEquipo({ equipo, onCerrar, onGuardado }) {
  const [trasladable, setTrasladable] = useState(equipo.trasladable ?? false);
  const [opciones, setOpciones] = useState(null);
  const [errorOpciones, setErrorOpciones] = useState('');
  const [intento, setIntento] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const editando = equipo.id_equipo !== undefined;

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([listarCategorias(options), listarEspacios(options)])
      .then(([categorias, espacios]) => {
        if (!controller.signal.aborted) setOpciones({ categorias, espacios });
      })
      .catch(err => {
        if (!controller.signal.aborted) setErrorOpciones(err.message);
      });
    return () => controller.abort();
  }, [intento]);

  async function guardar(event) {
    event.preventDefault();
    if (guardando) return;
    const form = event.currentTarget;
    const campos = new FormData(form);
    const nombre = campos.get('nombre').trim();
    if (!nombre) {
      setError('Ingresá el nombre del equipo.');
      form.elements.nombre.focus();
      return;
    }
    const datos = {
      nombre,
      categoria: Number(campos.get('categoria')),
      cantidad: Number(campos.get('cantidad')),
      estado: campos.get('estado'),
      trasladable,
      aula: campos.get('aula') ? Number(campos.get('aula')) : null,
    };
    const cambios = editando
      ? Object.fromEntries(Object.entries(datos).filter(([campo, valor]) => valor !== equipo[campo]))
      : datos;
    if (editando && !Object.keys(cambios).length) {
      onCerrar();
      return;
    }
    setError('');
    setGuardando(true);
    try {
      const guardado = editando
        ? await actualizarEquipamiento(equipo.id_equipo, cambios)
        : await crearEquipamiento(datos);
      onGuardado(guardado);
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  return (
    <CatalogoDialog titulo={editando ? 'Editar equipo' : 'Nuevo equipo'} onCerrar={onCerrar} guardando={guardando}>
      {errorOpciones && (
        <div className="catalogo-estado-error" role="alert">
          <p>No se pudieron cargar las categorías y los espacios. {errorOpciones}</p>
          <button className="catalogo-boton" onClick={() => {
            setErrorOpciones('');
            setIntento(i => i + 1);
          }}>Reintentar</button>
        </div>
      )}
      {!opciones && !errorOpciones && <p role="status">Cargando categorías y espacios…</p>}
      {!opciones && <button className="catalogo-boton" type="button" onClick={onCerrar}>Cerrar</button>}
      {opciones && (
        <form className="catalogo-form" onSubmit={guardar}>
          <label className="catalogo-ancho">
            Nombre del equipo
            <input name="nombre" required maxLength={150} defaultValue={equipo.nombre ?? ''} />
          </label>
          <label>
            Categoría
            <select name="categoria" required defaultValue={equipo.categoria ?? ''}>
              <option value="">Elegí una categoría</option>
              {opciones.categorias.map(cat => <option key={cat.id_categoria} value={cat.id_categoria}>{cat.nombre}</option>)}
            </select>
          </label>
          <label>
            Cantidad
            <input name="cantidad" type="number" min="1" max="2147483647" step="1" required defaultValue={equipo.cantidad ?? 1} />
          </label>
          <label>
            Movilidad
            <select name="movilidad" value={trasladable ? 'movil' : 'fijo'} onChange={e => setTrasladable(e.target.value === 'movil')}>
              <option value="fijo">Fijo</option>
              <option value="movil">Móvil</option>
            </select>
          </label>
          <label>
            {trasladable ? 'Espacio asignado (opcional)' : 'Espacio asignado (obligatorio)'}
            <select name="aula" required={!trasladable} defaultValue={equipo.aula ?? ''}>
              <option value="">{trasladable ? 'Sin espacio asignado' : 'Elegí un espacio'}</option>
              {opciones.espacios.map(aula => <option key={aula.id_aula} value={aula.id_aula}>{aula.nombre}</option>)}
            </select>
          </label>
          <label>
            Estado
            <select name="estado" defaultValue={equipo.estado ?? 'DISPONIBLE'}>
              {Object.entries(ESTADOS).map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
            </select>
          </label>
          {!opciones.categorias.length && <p className="catalogo-ancho" role="status">Para guardar un equipo, primero debe existir una categoría en el catálogo.</p>}
          {!trasladable && !opciones.espacios.length && <p className="catalogo-ancho" role="status">Registrá un espacio para poder asignarle equipamiento fijo.</p>}
          {error && <p className="catalogo-ancho catalogo-estado-error" role="alert">{error}</p>}
          <div className="catalogo-ancho catalogo-acciones">
            <button className="catalogo-boton catalogo-boton-principal" type="submit" disabled={guardando || !opciones.categorias.length || (!trasladable && !opciones.espacios.length)}>
              {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear equipo'}
            </button>
            <button className="catalogo-boton" type="button" disabled={guardando} onClick={onCerrar}>Cancelar</button>
          </div>
        </form>
      )}
    </CatalogoDialog>
  );
}

export default function Equipamiento({ puedeEditar }) {
  const [equipos, setEquipos] = useState(null);
  const [errorCarga, setErrorCarga] = useState('');
  const [intento, setIntento] = useState(0);
  const [formulario, setFormulario] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    listarEquipamientos({ signal: controller.signal })
      .then(datos => {
        if (!controller.signal.aborted) setEquipos(datos);
      })
      .catch(err => {
        if (!controller.signal.aborted) setErrorCarga(err.message);
      });
    return () => controller.abort();
  }, [intento]);

  function abrirFormulario(equipo) {
    setMensaje('');
    setError('');
    setFormulario(equipo);
  }

  function mostrarGuardado(equipo) {
    setEquipos(anteriores => [
      ...anteriores.filter(item => item.id_equipo !== equipo.id_equipo),
      equipo,
    ].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es') || a.id_equipo - b.id_equipo));
    setMensaje(`Se ${formulario.id_equipo ? 'actualizó' : 'creó'} el equipo «${equipo.nombre}».`);
    setFormulario(null);
  }

  async function eliminar(equipo) {
    if (eliminando || !window.confirm(`¿Querés eliminar el equipo «${equipo.nombre}»?`)) return;
    setError('');
    setMensaje('');
    setEliminando(true);
    try {
      await eliminarEquipamiento(equipo.id_equipo);
      setEquipos(anteriores => anteriores.filter(item => item.id_equipo !== equipo.id_equipo));
      setMensaje(`Se eliminó el equipo «${equipo.nombre}».`);
    } catch (err) {
      setError(err.message);
    } finally {
      setEliminando(false);
    }
  }

  return (
    <section className="panel" id="recursos" aria-labelledby="equipamiento-titulo">
      <div className="panel-heading">
        <div><h3 id="equipamiento-titulo">Recursos y equipamiento</h3></div>
        {puedeEditar && equipos && (
          <button className="catalogo-boton catalogo-boton-principal" disabled={eliminando} onClick={() => abrirFormulario({})}>Nuevo equipo</button>
        )}
      </div>
      {errorCarga && (
        <div className="catalogo-estado-error" role="alert">
          <p>No se pudo cargar el equipamiento. {errorCarga}</p>
          <button className="catalogo-boton" onClick={() => {
            setErrorCarga('');
            setIntento(i => i + 1);
          }}>Reintentar</button>
        </div>
      )}
      {!equipos && !errorCarga && <p role="status">Cargando equipamiento…</p>}
      {error && <p className="catalogo-estado-error" role="alert">{error}</p>}
      {mensaje && <p role="status">{mensaje}</p>}
      {equipos?.length === 0 && <p>Todavía no hay equipos registrados.</p>}
      {equipos?.length > 0 && (
        <div className="spaces-grid">
          {equipos.map(equipo => (
            <article className="space-card" key={equipo.id_equipo}>
              <div className="space-card-top">
                <span className="space-icon" aria-hidden="true">📦</span>
                <span className={`status ${equipo.estado === 'DISPONIBLE' ? 'available' : 'maintenance'}`}>
                  {ESTADOS[equipo.estado] ?? equipo.estado}
                </span>
              </div>
              <h4>{equipo.nombre}</h4>
              <p>{equipo.categoria_nombre}</p>
              <div className="space-details">
                <span>Cantidad: {equipo.cantidad}</span>
                <span>Ubicación: {equipo.aula_nombre ?? 'Sin espacio asignado'}</span>
                <span>{equipo.trasladable ? 'Equipamiento móvil' : 'Equipamiento fijo'}</span>
              </div>
              {puedeEditar && (
                <div className="catalogo-acciones">
                  <button className="catalogo-boton" disabled={eliminando} onClick={() => abrirFormulario(equipo)} aria-label={`Editar ${equipo.nombre}`}>Editar</button>
                  <button className="catalogo-boton catalogo-boton-eliminar" disabled={eliminando} onClick={() => eliminar(equipo)} aria-label={`Eliminar ${equipo.nombre}`}>Eliminar</button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
      {puedeEditar && formulario && <FormularioEquipo equipo={formulario} onCerrar={() => setFormulario(null)} onGuardado={mostrarGuardado} />}
    </section>
  );
}
