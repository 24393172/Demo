'use client';

import { useMemo, useState } from 'react';
import { rejillaCalendario } from '@/lib/datos';
import {
  nombreMesAnioCap,
  formatFechaMedia,
  formatFechaLarga,
  formatMoneda,
  inicialesHuesped,
  nombrePlataforma,
} from '@/lib/formato';

const DIAS_SEMANA = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export default function Calendario({ reservaciones }) {
  const hoy = new Date();
  const [year, setYear] = useState(hoy.getFullYear());
  const [month, setMonth] = useState(hoy.getMonth());
  const [seleccion, setSeleccion] = useState(null); // reservación abierta en el modal

  const semanas = useMemo(
    () => rejillaCalendario(reservaciones, year, month, hoy),
    [reservaciones, year, month] // eslint-disable-line react-hooks/exhaustive-deps
  );

  function mesAnterior() {
    const d = new Date(year, month - 1, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }
  function mesSiguiente() {
    const d = new Date(year, month + 1, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  return (
    <div>
      {/* Navegación de mes */}
      <div className="flex items-center justify-between mb-3">
        <BotonMes direccion="anterior" onClick={mesAnterior} />
        <h2 className="text-lg font-bold text-marino">
          {nombreMesAnioCap(year, month)}
        </h2>
        <BotonMes direccion="siguiente" onClick={mesSiguiente} />
      </div>

      {/* Encabezados de día */}
      <div className="grid grid-cols-7 mb-1">
        {DIAS_SEMANA.map((d, i) => (
          <div key={i} className="text-center text-sm font-semibold text-marino/40 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Rejilla */}
      <div className="grid grid-cols-7 gap-1.5">
        {semanas.flat().map((celda, i) => (
          <Celda key={i} celda={celda} onAbrir={setSeleccion} />
        ))}
      </div>

      {/* Leyenda */}
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-base">
        <Leyenda color="bg-marino" texto="Ocupado" />
        <Leyenda color="bg-white border border-gray-300" texto="Disponible" />
        <Leyenda color="bg-gray-300" texto="Bloqueado" />
      </div>

      {/* Modal de detalle */}
      {seleccion && (
        <ModalReserva reserva={seleccion} onCerrar={() => setSeleccion(null)} />
      )}
    </div>
  );
}

function Celda({ celda, onAbrir }) {
  if (!celda.dia) return <div />;

  const base =
    'aspect-square rounded-lg flex items-center justify-center text-base font-semibold select-none';
  const anillo = celda.esHoy ? 'ring-2 ring-turquesa ring-offset-1' : '';

  if (celda.estado === 'ocupado') {
    return (
      <button
        onClick={() => onAbrir(celda.reserva)}
        className={`${base} ${anillo} bg-marino text-white active:scale-95 transition`}
      >
        {celda.numero}
      </button>
    );
  }
  if (celda.estado === 'bloqueado') {
    return (
      <button
        onClick={() => onAbrir(celda.reserva)}
        className={`${base} ${anillo} bg-gray-300 text-gray-600 active:scale-95 transition`}
      >
        {celda.numero}
      </button>
    );
  }
  return (
    <div className={`${base} ${anillo} bg-white border border-gray-200 text-marino/70`}>
      {celda.numero}
    </div>
  );
}

function BotonMes({ direccion, onClick }) {
  const anterior = direccion === 'anterior';
  return (
    <button
      onClick={onClick}
      aria-label={anterior ? 'Mes anterior' : 'Mes siguiente'}
      className="w-11 h-11 rounded-full bg-white shadow-sm flex items-center justify-center text-marino active:scale-95 transition"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {anterior ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}
      </svg>
    </button>
  );
}

function Leyenda({ color, texto }) {
  return (
    <span className="inline-flex items-center gap-2 text-marino/70">
      <span className={`w-4 h-4 rounded ${color}`} />
      {texto}
    </span>
  );
}

function ModalReserva({ reserva, onCerrar }) {
  const esBloqueo = reserva.plataforma === 'bloqueo';
  const pagado = reserva.estado_pago === 'pagado';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={onCerrar}
    >
      <div className="absolute inset-0 bg-marino/40" />
      <div
        className="relative w-full sm:max-w-sm bg-white rounded-t-xl2 sm:rounded-xl2 p-6 shadow-2xl aparecer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto sm:hidden w-12 h-1.5 bg-gray-200 rounded-full mb-4" />

        {esBloqueo ? (
          <>
            <h3 className="text-xl font-bold text-marino">Fechas bloqueadas</h3>
            <p className="text-marino/60 mt-1">Bloqueado por el propietario o la empresa.</p>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-turquesa-suave text-turquesa flex items-center justify-center text-xl font-bold">
                {inicialesHuesped(reserva.huesped_inicial)}
              </div>
              <div>
                <h3 className="text-xl font-bold text-marino">Reservación</h3>
                <p className="text-marino/60">{nombrePlataforma(reserva.plataforma)}</p>
              </div>
            </div>
          </>
        )}

        <dl className="mt-5 space-y-3">
          <Fila etiqueta="Entrada">{formatFechaMedia(reserva.fecha_checkin)}</Fila>
          <Fila etiqueta="Salida">{formatFechaMedia(reserva.fecha_checkout)}</Fila>
          <Fila etiqueta="Noches">{reserva.noches}</Fila>

          {!esBloqueo && (
            <>
              <Fila etiqueta="Tarifa cobrada">
                <span className="font-bold">{formatMoneda(reserva.tarifa_bruta)}</span>
              </Fila>
              <Fila etiqueta="Estado de pago">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${
                    pagado
                      ? 'bg-turquesa-suave text-turquesa'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${pagado ? 'bg-turquesa' : 'bg-amber-500'}`} />
                  {pagado ? 'Pagado' : 'Pendiente'}
                </span>
              </Fila>
            </>
          )}
        </dl>

        <button
          onClick={onCerrar}
          className="mt-6 w-full rounded-xl bg-marino text-white py-3 text-base font-bold active:scale-[0.99] transition"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}

function Fila({ etiqueta, children }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-marino/60 text-base">{etiqueta}</dt>
      <dd className="text-marino text-base text-right">{children}</dd>
    </div>
  );
}
