import './calendario.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import Aviso from '../components/aviso.jsx';
import Icon from '../components/Icon.jsx';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const ETIQUETAS_TIPO = {
    CURSO: 'Curso', PRACTICA: 'Práctica', WORKSHOP: 'Workshop',
    CAPACITACION: 'Capacitación', LABORATORIO: 'Laboratorio', OTRA: 'Otra'
};
const fechaLarga = new Intl.DateTimeFormat('es-AR', { dateStyle: 'full' });
const horario = r => `${r.horario_inicio.slice(0, 5)} a ${r.horario_fin.slice(0, 5)} hs`;
const nombresAulas = r => r.aulas.map(aula => aula.nombre).join(', ') || 'Sin aula asignada';
const bloqueaAula = r => r.estado === 'Pendiente' || r.estado === 'Confirmada';

function sumarDias(fecha, cantidad) {
    const nueva = new Date(fecha);
    nueva.setDate(nueva.getDate() + cantidad);
    return nueva;
}

function claveFecha(fecha) {
    const y = fecha.getFullYear();
    const m = String(fecha.getMonth() + 1).padStart(2, '0');
    const d = String(fecha.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function lunesDe(fecha) {
    const dia = (fecha.getDay() + 6) % 7;
    return sumarDias(fecha, -dia);
}

function esMismoDia(a, b) {
    return claveFecha(a) === claveFecha(b);
}

function esDiaHabil(fecha) {
    return fecha.getDay() >= 1 && fecha.getDay() <= 5;
}

function nombreMes(fecha) {
    return new Intl.DateTimeFormat('es-AR', {
        month: 'long',
        year: 'numeric'
    }).format(fecha);
}

function siguienteHabil(fecha, paso) {
    let dia = fecha;
    while (!esDiaHabil(dia)) dia = sumarDias(dia, paso);
    return dia;
}

function Bloque({ reserva, conflicto, compacto, abrir }) {
    return (
        <button type="button" className={'bloque' + (reserva.estado === 'Cancelada' ? ' cancelada' : '') +
            (conflicto ? ' conflicto' : '')} onClick={() => abrir(reserva)}>
            <strong>{horario(reserva)}</strong>
            <span>{reserva.actividad_nombre}</span>
            {!compacto && <span className="muted">{nombresAulas(reserva)}</span>}
            <Badge tono={bloqueaAula(reserva) ? 'info' : 'neutro'}>{reserva.estado || 'Sin estado'}</Badge>
            {conflicto && <Badge tono="err">Conflicto de horario</Badge>}
        </button>
    );
}

function DetalleReserva({ reserva, cerrar }) {
    const dialogo = useRef(null);
    const nav = useNavigate();
    useEffect(() => {
        const elemento = dialogo.current;
        elemento.showModal();
        return () => elemento.close();
    }, []);

    return (
        <dialog ref={dialogo} className="cal-detalle" aria-labelledby="reserva-titulo"
            onCancel={e => { e.preventDefault(); cerrar(); }}>
            <h3 id="reserva-titulo">{reserva.actividad_nombre}</h3>
            <p>{fechaLarga.format(new Date(reserva.fecha_reserva + 'T12:00:00'))} · {horario(reserva)}</p>
            <p>{nombresAulas(reserva)} · {reserva.estado || 'Sin estado'}</p>
            {reserva.detalle && <p>{reserva.detalle}</p>}
            {reserva.estado === 'Pendiente' && (
                <Button onClick={() => nav('/pedidos', { state: { sel: reserva.id_reserva } })}>
                    Ver en Pedidos
                </Button>
            )}
            <Button variant="secundario" onClick={cerrar}>Cerrar</Button>
        </dialog>
    );
}

export default function Calendario({ reservas, espacios, actividades, cargando, error }) {
    const [hoyReal] = useState(() => new Date());
    const [vista, setVista] = useState('mes');
    const [fechaSeleccionada, setFechaSeleccionada] = useState(() => siguienteHabil(hoyReal, 1));
    const [mesActual, setMesActual] = useState(() =>
        new Date(hoyReal.getFullYear(), hoyReal.getMonth(), 1)
    );
    const [detalle, setDetalle] = useState(null);
    const [f, setF] = useState({ sp: '', tipo: '', estado: '' });

    const tiposPorActividad = useMemo(() =>
        new Map(actividades.map(a => [a.id_actividad, a.tipo])), [actividades]);
    const tipos = [...new Set(tiposPorActividad.values())].sort();
    const estados = [...new Set(reservas.map(r => r.estado || 'Sin estado'))].sort();
    const reservasPorFecha = useMemo(() => {
        const grupos = new Map();
        for (const reserva of reservas) {
            if (!grupos.has(reserva.fecha_reserva)) grupos.set(reserva.fecha_reserva, []);
            grupos.get(reserva.fecha_reserva).push(reserva);
        }
        for (const grupo of grupos.values()) {
            grupo.sort((a, b) => a.horario_inicio.localeCompare(b.horario_inicio));
        }
        return grupos;
    }, [reservas]);

    const enConflicto = r => bloqueaAula(r) && reservasPorFecha.get(r.fecha_reserva).some(otra =>
        otra.id_reserva !== r.id_reserva && bloqueaAula(otra) &&
        otra.horario_inicio < r.horario_fin && r.horario_inicio < otra.horario_fin &&
        otra.aulas.some(a => r.aulas.some(b => a.id === b.id))
    );

    const hayFiltros = f.sp || f.tipo || f.estado;
    const seleccionarFecha = fecha => {
        setFechaSeleccionada(fecha);
        setMesActual(new Date(fecha.getFullYear(), fecha.getMonth(), 1));
        setVista('dia');
    };

    const moverMes = cantidad => {
        const mes = new Date(mesActual.getFullYear(), mesActual.getMonth() + cantidad, 1);
        setMesActual(mes);
        setFechaSeleccionada(siguienteHabil(mes, 1));
    };

    const moverDia = cantidad => seleccionarFecha(
        siguienteHabil(sumarDias(fechaSeleccionada, cantidad), cantidad)
    );

    const actividadesDelDia = fecha =>
        (reservasPorFecha.get(claveFecha(fecha)) || []).filter(r =>
            (!f.sp || r.aulas.some(a => String(a.id) === f.sp)) &&
            (!f.tipo || tiposPorActividad.get(r.actividad) === f.tipo) &&
            (!f.estado || (r.estado || 'Sin estado') === f.estado)
        );
    const semanaActual = lunesDe(fechaSeleccionada);

    // Construcción del almanaque mensual de lunes a viernes.
    const primerDia = new Date(
        mesActual.getFullYear(),
        mesActual.getMonth(),
        1
    );

    const ultimoDia = new Date(
        mesActual.getFullYear(),
        mesActual.getMonth() + 1,
        0
    );

    let primerHabil = new Date(primerDia);

    while (!esDiaHabil(primerHabil)) {
        primerHabil = sumarDias(primerHabil, 1);
    }

    const espaciosIniciales = (primerHabil.getDay() + 6) % 7;
    const celdasMes = [];

    for (let i = 0; i < espaciosIniciales; i++) {
        celdasMes.push(null);
    }

    for (
        let fecha = new Date(primerHabil);
        fecha <= ultimoDia;
        fecha = sumarDias(fecha, 1)
    ) {
        if (esDiaHabil(fecha)) {
            celdasMes.push(new Date(fecha));
        }
    }

    while (celdasMes.length % 5 !== 0) {
        celdasMes.push(null);
    }

    const reservasDelDia = actividadesDelDia(fechaSeleccionada);
    const columnasDia = espacios.filter(a => !f.sp || String(a.id_aula) === f.sp);
    if (reservasDelDia.some(r => !r.aulas.length)) {
        columnasDia.push({ id_aula: null, nombre: 'Sin aula asignada' });
    }
    const horasInicio = reservasDelDia.map(r => Number(r.horario_inicio.slice(0, 2)));
    const horasFin = reservasDelDia.map(r => {
        const [hora, minuto, segundo] = r.horario_fin.split(':').map(Number);
        return hora + (minuto || segundo ? 1 : 0);
    });
    const desdeHora = Math.min(8, ...horasInicio);
    const hastaHora = Math.max(20, ...horasFin);
    const horas = Array.from({ length: hastaHora - desdeHora }, (_, i) => i + desdeHora);
    const fechasVisibles = vista === 'mes' ? celdasMes.filter(Boolean)
        : vista === 'semana' ? DIAS.map((_, i) => sumarDias(semanaActual, i)) : [fechaSeleccionada];
    const reservasVisibles = fechasVisibles.flatMap(actividadesDelDia);
    const pendientesSinAula = reservasVisibles.filter(r => r.estado === 'Pendiente' && !r.aulas.length);

    if (cargando) return <p role="status">Cargando calendario…</p>;
    if (error) return <Aviso tono="error" titulo="No se pudo cargar el calendario">{error}</Aviso>;

    return (
        <div className="calendario-vista">

            {/* ENCABEZADO Y FILTROS */}
            <section
                className="filtros"
                aria-label="Vista y filtros del calendario"
            >
                <div className="segmentado" role="tablist" aria-label="Vista">
                    {[
                        ['dia', 'Día'],
                        ['semana', 'Semana'],
                        ['mes', 'Mes']
                    ].map(([k, l]) => (
                        <button
                            key={k}
                            role="tab"
                            aria-selected={vista === k}
                            className={vista === k ? 'on' : ''}
                            onClick={() => setVista(k)}
                        >
                            {l}
                        </button>
                    ))}
                </div>

                {vista === 'dia' && (
                    <div className="row">
                        <button
                            className="btn-icon"
                            aria-label="Día anterior"
                            onClick={() => moverDia(-1)}
                        >
                            <Icon name="chevron_left" />
                        </button>

                        <strong>
                            {fechaLarga.format(fechaSeleccionada)}
                        </strong>

                        <button
                            className="btn-icon"
                            aria-label="Día siguiente"
                            onClick={() => moverDia(1)}
                        >
                            <Icon name="chevron_right" />
                        </button>
                    </div>
                )}

                {vista === 'mes' && (
                    <div className="mes-navegacion">
                        <button
                            className="btn-icon"
                            aria-label="Mes anterior"
                            onClick={() => moverMes(-1)}
                        >
                            <Icon name="chevron_left" />
                        </button>

                        <strong className="mes-titulo">
                            {nombreMes(mesActual)}
                        </strong>

                        <button
                            className="btn-icon"
                            aria-label="Mes siguiente"
                            onClick={() => moverMes(1)}
                        >
                            <Icon name="chevron_right" />
                        </button>
                    </div>
                )}

                <select
                    aria-label="Espacio"
                    value={f.sp}
                    onChange={e => setF({ ...f, sp: e.target.value })}
                >
                    <option value="">Todos los espacios</option>
                    {espacios.map(s => (
                        <option key={s.id_aula} value={s.id_aula}>
                            {s.nombre}
                        </option>
                    ))}
                </select>

                <select
                    aria-label="Actividad"
                    value={f.tipo}
                    onChange={e => setF({ ...f, tipo: e.target.value })}
                >
                    <option value="">Todas las actividades</option>
                    {tipos.map(t => (
                        <option key={t} value={t}>{ETIQUETAS_TIPO[t] || t}</option>
                    ))}
                </select>

                <select
                    aria-label="Estado"
                    value={f.estado}
                    onChange={e => setF({ ...f, estado: e.target.value })}
                >
                    <option value="">Todos los estados</option>
                    {estados.map(estado => <option key={estado}>{estado}</option>)}
                </select>

                {hayFiltros && (
                    <Button
                        variant="texto"
                        onClick={() => setF({
                            sp: '',
                            tipo: '',
                            estado: ''
                        })}
                    >
                        Limpiar filtros
                    </Button>
                )}
            </section>

            {/* LEYENDA */}
            <div className="leyenda" aria-label="Leyenda">
                <Badge tono="err">Conflicto de horario</Badge>
                <span className="ley-mant">
                    Espacio en mantenimiento
                </span>
            </div>

            {pendientesSinAula.length > 0 && (
                <Aviso tono="info" titulo="Reservas pendientes de asignación">
                    {pendientesSinAula.length} sin aula asignada en el período visible.
                </Aviso>
            )}

            {/* VISTA SEMANAL */}
            {vista === 'semana' && (
                <section className="semana">
                    {DIAS.map((d, i) => {
                        const fechaDia = sumarDias(semanaActual, i);
                        const reservasFecha = actividadesDelDia(fechaDia);

                        return (
                            <div
                                key={d}
                                className={
                                    'dia' +
                                    (esMismoDia(fechaDia, hoyReal) ? ' hoy' : '')
                                }
                            >
                                <button
                                    className="dia-tit"
                                    onClick={() => seleccionarFecha(fechaDia)}
                                >
                                    <span>
                                        {d} {fechaDia.getDate()}
                                    </span>

                                    {esMismoDia(fechaDia, hoyReal) && (
                                        <Badge tono="info">Hoy</Badge>
                                    )}
                                </button>

                                {reservasFecha.map(r => (
                                    <Bloque key={r.id_reserva} reserva={r} conflicto={enConflicto(r)} abrir={setDetalle} />
                                ))}
                            </div>
                        );
                    })}
                </section>
            )}

            {/* VISTA DIARIA */}
            {vista === 'dia' && columnasDia.length > 0 && (
                <section className="card dia-grilla" style={{
                    gridTemplateColumns: `64px repeat(${columnasDia.length}, minmax(140px,1fr))`
                }}>
                    <span />
                    {columnasDia.map(s => (
                        <strong key={s.id_aula ?? 'sin-aula'} className="dg-esp">
                            {s.nombre}
                            {s.estado === 'MANTENIMIENTO' && <Badge tono="warn">Mantenimiento</Badge>}
                            {s.estado === 'FUERA_SERVICIO' && <Badge tono="warn">Fuera de servicio</Badge>}
                        </strong>
                    ))}
                    {horas.map(h => (
                        <div key={h} className="dg-fila" style={{ display: 'contents' }}>
                            <span className="dg-hora">{h}:00</span>
                            {columnasDia.map(s => (
                                <div key={s.id_aula ?? 'sin-aula'} className={'dg-celda' +
                                    (s.estado === 'MANTENIMIENTO' ? ' mant' : '')}>
                                    {reservasDelDia.filter(r =>
                                        Number(r.horario_inicio.slice(0, 2)) === h &&
                                        (s.id_aula === null ? !r.aulas.length : r.aulas.some(a => a.id === s.id_aula))
                                    ).map(r => (
                                        <Bloque key={r.id_reserva} reserva={r} compacto conflicto={enConflicto(r)} abrir={setDetalle} />
                                    ))}
                                </div>
                            ))}
                        </div>
                    ))}
                </section>
            )}

            {/* VISTA MENSUAL */}
            {vista === 'mes' && (
                <section className="mes">
                    {DIAS.map(d => (
                        <strong key={d} className="mes-cab">
                            {d}
                        </strong>
                    ))}

                    {celdasMes.map((fecha, i) => {
                        if (!fecha) {
                            return (
                                <div
                                    key={'vacio-' + i}
                                    className="mes-dia mes-vacio"
                                />
                            );
                        }

                        const delDia = actividadesDelDia(fecha);
                        const esHoy = esMismoDia(fecha, hoyReal);
                        const seleccionada = esMismoDia(
                            fecha,
                            fechaSeleccionada
                        );

                        return (
                            <div
                                key={claveFecha(fecha)}
                                className={
                                    'mes-dia' +
                                    (esHoy ? ' hoy' : '') +
                                    (seleccionada ? ' seleccionado' : '')
                                }
                            >
                                <button type="button" className="mes-num" aria-label={fechaLarga.format(fecha)}
                                    onClick={() => seleccionarFecha(fecha)}>
                                    {fecha.getDate()}
                                </button>

                                {esHoy && (
                                    <Badge tono="info">Hoy</Badge>
                                )}

                                {delDia.slice(0, 3).map(r => (
                                    <button type="button" key={r.id_reserva}
                                        className={'mes-act' + (enConflicto(r) ? ' conflicto' : '') +
                                            (r.estado === 'Cancelada' ? ' cancelada' : '')}
                                        onClick={() => setDetalle(r)}>
                                        {r.horario_inicio.slice(0, 5)} {r.actividad_nombre}
                                    </button>
                                ))}

                                {delDia.length > 3 && (
                                    <span className="muted">
                                        +{delDia.length - 3} más
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </section>
            )}

            {/* AVISO CUANDO NO HAY ACTIVIDADES */}
            {!reservasVisibles.length && (
                <Aviso tono="info" titulo="No hay reservas en este período">
                    {hayFiltros && 'Probá con otro espacio, tipo o estado.'}
                </Aviso>
            )}
            {detalle && <DetalleReserva reserva={detalle} cerrar={() => setDetalle(null)} />}
        </div>
    );
}
