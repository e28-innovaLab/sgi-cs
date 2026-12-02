import { useEffect, useMemo, useState } from 'react'

// Volver a una pantalla vuelve a consultar los datos, incluidas las ediciones de otras pantallas.
export function useListaPorSeccion(listar, seccion, sesion) {
  const [resultado, setResultado] = useState(null)
  const [revision, setRevision] = useState(0)
  const solicitud = useMemo(() => ({ listar, seccion, sesion, revision }), [listar, seccion, sesion, revision])

  useEffect(() => {
    if (!solicitud.sesion || !solicitud.seccion) return
    const controlador = new AbortController()
    const { signal } = controlador
    solicitud.listar({ signal }).then(datos => {
      if (!signal.aborted) setResultado({ datos, solicitud })
    }).catch(error => {
      if (!signal.aborted) setResultado({ error: error.message, solicitud })
    })
    return () => controlador.abort()
  }, [solicitud])

  const actual = resultado?.solicitud === solicitud
  return {
    datos: actual ? resultado.datos ?? [] : [],
    error: actual ? resultado.error : '',
    cargando: Boolean(sesion && seccion && !actual),
    recargar: () => setRevision(valor => valor + 1),
  }
}
