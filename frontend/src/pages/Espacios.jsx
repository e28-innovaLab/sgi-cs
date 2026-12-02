import { useEffect, useState } from 'react'
import { actualizarEspacio, crearEspacio, eliminarEspacio, listarEspacios } from '../api/espacios.js'
import CatalogoDialog from '../components/CatalogoDialog.jsx'
import './catalogos.css'

const tipos = { AULA: 'Aula', LABORATORIO: 'Laboratorio', TALLER: 'Taller', OTRO: 'Otro' }
const estados = {
  DISPONIBLE: 'Disponible',
  MANTENIMIENTO: 'En mantenimiento',
  FUERA_SERVICIO: 'Fuera de servicio',
}
const clasesEstado = { DISPONIBLE: 'available', MANTENIMIENTO: 'maintenance', FUERA_SERVICIO: 'occupied' }

function FormularioEspacio({ espacio, ocupado, error, onCerrar, onGuardar }) {
  function enviar(evento) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    const valores = {
      nombre: datos.get('nombre'),
      tipo: datos.get('tipo'),
      estado: datos.get('estado'),
      capacidad: Number(datos.get('capacidad')),
      ubicacion: datos.get('ubicacion'),
      caracteristicas: datos.get('caracteristicas'),
      sillas: Number(datos.get('sillas')),
      mesas: Number(datos.get('mesas')),
      color: datos.get('color'),
    }
    const cambios = espacio
      ? Object.fromEntries(Object.entries(valores).filter(([campo, valor]) => valor !== (espacio[campo] ?? '')))
      : valores
    onGuardar(cambios)
  }

  return (
    <CatalogoDialog titulo={espacio ? 'Editar espacio' : 'Nuevo espacio'} guardando={ocupado} onCerrar={onCerrar}>
      <form className="catalogo-form" onSubmit={enviar}>
        <label className="catalogo-ancho">Nombre
          <input name="nombre" defaultValue={espacio?.nombre} maxLength={100} pattern=".*\S.*" required />
        </label>
        <label>Tipo
          <select name="tipo" defaultValue={espacio?.tipo ?? 'AULA'}>
            {Object.entries(tipos).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
          </select>
        </label>
        <label>Estado
          <select name="estado" defaultValue={espacio?.estado ?? 'DISPONIBLE'}>
            {Object.entries(estados).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
          </select>
        </label>
        <label>Capacidad (personas)
          <input name="capacidad" type="number" min="1" max="2147483647" defaultValue={espacio?.capacidad} required />
        </label>
        <label>Ubicación
          <input name="ubicacion" maxLength={200} defaultValue={espacio?.ubicacion} />
        </label>
        <label>Sillas
          <input name="sillas" type="number" min="0" max="2147483647" defaultValue={espacio?.sillas ?? 0} required />
        </label>
        <label>Mesas
          <input name="mesas" type="number" min="0" max="2147483647" defaultValue={espacio?.mesas ?? 0} required />
        </label>
        <label>Color
          <input name="color" maxLength={30} defaultValue={espacio?.color ?? ''} />
        </label>
        <label className="catalogo-ancho">Características
          <textarea name="caracteristicas" rows={3} defaultValue={espacio?.caracteristicas} />
        </label>
        {error && <p role="alert" className="catalogo-ancho catalogo-estado-error">{error}</p>}
        <div className="catalogo-acciones catalogo-ancho">
          <button type="submit" className="catalogo-boton catalogo-boton-principal" disabled={ocupado}>
            {ocupado ? 'Guardando…' : espacio ? 'Guardar cambios' : 'Crear espacio'}
          </button>
          <button type="button" className="catalogo-boton" disabled={ocupado} onClick={onCerrar}>Cancelar</button>
        </div>
      </form>
    </CatalogoDialog>
  )
}

export default function Espacios({ puedeEditar }) {
  const [espacios, setEspacios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [intento, setIntento] = useState(0)
  const [errorLista, setErrorLista] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [aviso, setAviso] = useState('')
  const [editor, setEditor] = useState(null)
  const [ocupado, setOcupado] = useState(false)

  useEffect(() => {
    const peticion = new AbortController()
    listarEspacios({ signal: peticion.signal })
      .then(lista => { if (!peticion.signal.aborted) setEspacios(lista) })
      .catch(error => { if (!peticion.signal.aborted) setErrorLista(error.message) })
      .finally(() => { if (!peticion.signal.aborted) setCargando(false) })
    return () => peticion.abort()
  }, [intento])

  function reintentar() {
    setCargando(true)
    setErrorLista('')
    setIntento(n => n + 1)
  }

  function abrir(espacio) {
    setAviso('')
    setErrorAccion('')
    setEditor({ espacio })
  }

  function cerrar() {
    setEditor(null)
    setErrorAccion('')
  }

  async function guardar(datos) {
    if (ocupado) return
    const original = editor.espacio
    if (original && !Object.keys(datos).length) {
      cerrar()
      return
    }
    setOcupado(true)
    setErrorAccion('')
    try {
      const guardado = original ? await actualizarEspacio(original.id_aula, datos) : await crearEspacio(datos)
      setEspacios(actuales => {
        const lista = actuales.filter(espacio => espacio.id_aula !== guardado.id_aula)
        return [...lista, guardado].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
      })
      setAviso(`Espacio ${original ? 'actualizado' : 'creado'}: ${guardado.nombre}.`)
      cerrar()
    } catch (error) {
      setErrorAccion(error.message)
    } finally {
      setOcupado(false)
    }
  }

  async function eliminar(espacio) {
    if (ocupado || !window.confirm(`¿Eliminar el espacio «${espacio.nombre}»?`)) return
    setOcupado(true)
    setAviso('')
    setErrorAccion('')
    try {
      await eliminarEspacio(espacio.id_aula)
      setEspacios(actuales => actuales.filter(item => item.id_aula !== espacio.id_aula))
      setAviso(`Se eliminó el espacio «${espacio.nombre}».`)
    } catch (error) {
      setErrorAccion(error.message)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <section className="panel" id="espacios" aria-labelledby="espacios-titulo">
      <div className="panel-heading">
        <div>
          <h3 id="espacios-titulo">Espacios registrados</h3>
          <p>Consultá capacidad, características y estado.</p>
        </div>
        {puedeEditar && <button type="button" className="catalogo-boton catalogo-boton-principal"
          disabled={cargando || Boolean(errorLista) || ocupado} onClick={() => abrir(null)}>Nuevo espacio</button>}
      </div>
      {cargando && <p role="status">Cargando espacios…</p>}
      {errorLista && <div>
        <p role="alert" className="catalogo-estado-error">{errorLista}</p>
        <button type="button" className="catalogo-boton" onClick={reintentar}>Reintentar</button>
      </div>}
      {errorAccion && !editor && <p role="alert" className="catalogo-estado-error">{errorAccion}</p>}
      {aviso && <p role="status">{aviso}</p>}
      {!cargando && !errorLista && !espacios.length && <p>No hay espacios registrados.</p>}
      <div className="spaces-grid">
        {espacios.map(espacio => (
          <article className="space-card" key={espacio.id_aula}>
            <div className="space-card-top">
              <span className="space-icon" aria-hidden="true">⌂</span>
              <span className={`status ${clasesEstado[espacio.estado] ?? ''}`}>{estados[espacio.estado] ?? espacio.estado}</span>
            </div>
            <h4>{espacio.nombre}</h4>
            <p>{tipos[espacio.tipo] ?? espacio.tipo}</p>
            <div className="space-details">
              <span>Capacidad: {espacio.capacidad} personas</span>
              {espacio.ubicacion && <span>Ubicación: {espacio.ubicacion}</span>}
              <span>Sillas: {espacio.sillas} · Mesas: {espacio.mesas}</span>
              {espacio.color && <span>Color: {espacio.color}</span>}
              {espacio.caracteristicas && <span>Características: {espacio.caracteristicas}</span>}
            </div>
            {puedeEditar && <div className="catalogo-acciones">
              <button type="button" className="catalogo-boton" disabled={ocupado}
                aria-label={`Editar ${espacio.nombre}`} onClick={() => abrir(espacio)}>Editar</button>
              <button type="button" className="catalogo-boton catalogo-boton-eliminar" disabled={ocupado}
                aria-label={`Eliminar ${espacio.nombre}`} onClick={() => eliminar(espacio)}>Eliminar</button>
            </div>}
          </article>
        ))}
      </div>
      {puedeEditar && editor && <FormularioEspacio espacio={editor.espacio} ocupado={ocupado}
        error={errorAccion} onCerrar={cerrar} onGuardar={guardar} />}
    </section>
  )
}
