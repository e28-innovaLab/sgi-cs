import { useEffect, useId, useRef } from 'react';

export default function CatalogoDialog({ titulo, onCerrar, guardando, children }) {
  const ref = useRef(null);
  const tituloId = useId();

  useEffect(() => {
    const dialogo = ref.current;
    dialogo.showModal();
    return () => dialogo.close();
  }, []);

  function cancelar(event) {
    event.preventDefault();
    if (!guardando) onCerrar();
  }

  return (
    <dialog ref={ref} className="catalogo-dialog" aria-labelledby={tituloId} onCancel={cancelar}>
      <h3 id={tituloId}>{titulo}</h3>
      {children}
    </dialog>
  );
}
