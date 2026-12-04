import { useEffect, useState } from 'react';
import {
  actualizarCategoria,
  crearCategoria,
  eliminarCategoria,
  listarCategorias,
} from '../api/categorias.js';
import { listarEquipamientos } from '../api/equipamiento.js';
import CatalogoDialog from '../components/CatalogoDialog.jsx';
import './Categorias.css';
import './catalogos.css';

function FormularioCategoria({ categoria, onCerrar, onGuardado }) {
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const editando = categoria.id_categoria !== undefined;

  async function guardar(event) {
    event.preventDefault();
    if (guardando) return;

    const nombre = new FormData(event.currentTarget).get('nombre').trim();

    if (!nombre) {
      setError('Ingresá el nombre de la categoría.');
      return;
    }

    setError('');
    setGuardando(true);

    try {
      const guardada = editando
        ? await actualizarCategoria(categoria.id_categoria, { nombre })
        : await crearCategoria({ nombre });

      onGuardado(guardada);
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  return (
    <CatalogoDialog
      titulo={editando ? 'Editar categoría' : 'Nueva categoría'}
      onCerrar={onCerrar}
      guardando={guardando}
    >
      <form className="catalogo-form" onSubmit={guardar}>
        <label className="catalogo-ancho">
          Nombre de la categoría
          <input
            name="nombre"
            required
            maxLength={100}
            defaultValue={categoria.nombre ?? ''}
            autoFocus
          />
        </label>

        {error && (
          <p className="catalogo-ancho catalogo-estado-error" role="alert">
            {error}
          </p>
        )}

        <div className="catalogo-ancho catalogo-acciones">
          <button
            className="catalogo-boton catalogo-boton-principal"
            type="submit"
            disabled={guardando}
          >
            {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear categoría'}
          </button>
          <button
            className="catalogo-boton"
            type="button"
            disabled={guardando}
            onClick={onCerrar}
          >
            Cancelar
          </button>
        </div>
      </form>
    </CatalogoDialog>
  );
}

export default function Categorias({ puedeEditar }) {
  const [categorias, setCategorias] = useState(null);
  const [equipamientos, setEquipamientos] = useState(null);
  const [categoriaActiva, setCategoriaActiva] = useState(null);
  const [errorCarga, setErrorCarga] = useState('');
  const [intento, setIntento] = useState(0);
  const [formulario, setFormulario] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    listarCategorias({ signal: controller.signal })
      .then(datos => {
        if (controller.signal.aborted) return;

        setCategorias(datos);
        setCategoriaActiva(actual =>
          datos.find(cat => cat.id_categoria === actual?.id_categoria) ?? datos[0] ?? null
        );
      })
      .catch(err => {
        if (!controller.signal.aborted) setErrorCarga(err.message);
      });

    return () => controller.abort();
  }, [intento]);

  useEffect(() => {
    if (!categoriaActiva) {
      setEquipamientos([]);
      return;
    }

    const controller = new AbortController();
    setEquipamientos(null);

    listarEquipamientos({
      signal: controller.signal,
    }).then(datos => {
      if (!controller.signal.aborted) {
        setEquipamientos(datos.filter(
          equipo => equipo.categoria === categoriaActiva.id_categoria
        ));
      }
    }).catch(err => {
      if (!controller.signal.aborted) setErrorCarga(err.message);
    });

    return () => controller.abort();
  }, [categoriaActiva]);

  function abrirFormulario(categoria) {
    setMensaje('');
    setError('');
    setFormulario(categoria);
  }

  function mostrarGuardado(categoria) {
    setCategorias(anteriores => {
      const actualizadas = [
        ...anteriores.filter(item => item.id_categoria !== categoria.id_categoria),
        categoria,
      ];

      return actualizadas.sort((a, b) =>
        a.nombre.localeCompare(b.nombre, 'es') ||
        a.id_categoria - b.id_categoria
      );
    });

    setCategoriaActiva(categoria);
    setMensaje(
      `Se ${formulario.id_categoria ? 'actualizó' : 'creó'} la categoría «${categoria.nombre}».`
    );
    setFormulario(null);
  }

  async function eliminar(categoria) {
    if (
      eliminando ||
      !window.confirm(`¿Querés eliminar la categoría «${categoria.nombre}»?`)
    ) return;

    setError('');
    setMensaje('');
    setEliminando(true);

    try {
      await eliminarCategoria(categoria.id_categoria);

      const restantes = categorias.filter(
        item => item.id_categoria !== categoria.id_categoria
      );

      setCategorias(restantes);
      setCategoriaActiva(actual =>
        actual?.id_categoria === categoria.id_categoria
          ? restantes[0] ?? null
          : actual
      );

      setMensaje(`Se eliminó la categoría «${categoria.nombre}».`);
    } catch (err) {
      setError(err.message);
    } finally {
      setEliminando(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>Categorías de equipamiento</h3>
          <p>Administrá las categorías y consultá sus equipos asociados.</p>
        </div>

        {puedeEditar && categorias && (
          <button
            className="catalogo-boton catalogo-boton-principal"
            disabled={eliminando}
            onClick={() => abrirFormulario({})}
          >
            Nueva categoría
          </button>
        )}
      </div>

      {errorCarga && (
        <div className="catalogo-estado-error" role="alert">
          <p>No se pudieron cargar los datos. {errorCarga}</p>
          <button
            className="catalogo-boton"
            onClick={() => {
              setErrorCarga('');
              setIntento(i => i + 1);
            }}
          >
            Reintentar
          </button>
        </div>
      )}

      {error && <p className="catalogo-estado-error" role="alert">{error}</p>}
      {mensaje && <p role="status">{mensaje}</p>}

      {!categorias && !errorCarga && <p role="status">Cargando categorías…</p>}

      {categorias && (
        <div className="categorias-layout">
          <aside className="categorias-panel">
            <h4>Categorías</h4>

            {categorias.length === 0 && (
              <p>Todavía no hay categorías registradas.</p>
            )}

            {categorias.map(categoria => (
              <article
                key={categoria.id_categoria}
                className={`categorias-item ${
                  categoriaActiva?.id_categoria === categoria.id_categoria
                    ? 'activa'
                    : ''
                }`}
              >
                <button
                  className="categorias-seleccion"
                  onClick={() => setCategoriaActiva(categoria)}
                >
                  {categoria.nombre}
                </button>

                {puedeEditar && (
                  <div className="catalogo-acciones">
                    <button
                      className="catalogo-boton"
                      disabled={eliminando}
                      onClick={() => abrirFormulario(categoria)}
                    >
                      Editar
                    </button>
                    <button
                      className="catalogo-boton catalogo-boton-eliminar"
                      disabled={eliminando}
                      onClick={() => eliminar(categoria)}
                    >
                      Eliminar
                    </button>
                  </div>
                )}
              </article>
            ))}
          </aside>

          <div className="categorias-panel">
            <h4>
              {categoriaActiva
                ? `Equipamientos: ${categoriaActiva.nombre}`
                : 'Equipamientos'}
            </h4>

            {!categoriaActiva && (
              <p>Seleccioná una categoría para consultar sus equipamientos.</p>
            )}

            {categoriaActiva && !equipamientos && (
              <p role="status">Cargando equipamientos…</p>
            )}

            {equipamientos?.length === 0 && (
              <p>Esta categoría todavía no tiene equipamientos asociados.</p>
            )}

            {equipamientos?.length > 0 && (
              <div className="categorias-tabla-wrapper">
                <table className="categorias-tabla">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Cantidad</th>
                      <th>Estado</th>
                      <th>Movilidad</th>
                      <th>Espacio asignado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {equipamientos.map(equipo => (
                      <tr key={equipo.id_equipo}>
                        <td>{equipo.nombre}</td>
                        <td>{equipo.cantidad}</td>
                        <td>{equipo.estado}</td>
                        <td>{equipo.trasladable ? 'Móvil' : 'Fijo'}</td>
                        <td>{equipo.aula_nombre ?? 'Sin espacio asignado'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {puedeEditar && formulario && (
        <FormularioCategoria
          categoria={formulario}
          onCerrar={() => setFormulario(null)}
          onGuardado={mostrarGuardado}
        />
      )}
    </section>
  );
}
