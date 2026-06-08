'use client';

import { formatMoneda, formatMonedaCorta, nombreMesAnioCap } from '@/lib/formato';

export default function TablaIngresos({ filas, nombrePropiedad }) {
  const totalNeto = filas.reduce((s, f) => s + f.neto, 0);
  const conActividad = filas.filter((f) => f.numReservas > 0);

  function descargarCSV() {
    const encabezado = [
      'Mes',
      'Reservaciones',
      'Ingresos brutos (MXN)',
      'Comision empresa (MXN)',
      'Neto al propietario (MXN)',
    ];
    const lineas = filas.map((f) => [
      nombreMesAnioCap(f.year, f.month),
      f.numReservas,
      f.bruto.toFixed(2),
      f.comision.toFixed(2),
      f.neto.toFixed(2),
    ]);

    const contenido = [encabezado, ...lineas]
      .map((fila) => fila.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    // BOM para que Excel respete los acentos
    const blob = new Blob(['﻿' + contenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (nombrePropiedad || 'propiedad')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.href = url;
    a.download = `ingresos-${slug}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      {/* Resumen + descarga */}
      <div className="rounded-xl2 bg-marino text-white p-5">
        <p className="text-marino-suave/70 text-base">En los últimos 6 meses usted recibió</p>
        <p className="text-3xl font-extrabold mt-1">{formatMonedaCorta(totalNeto)}</p>
        <button
          onClick={descargarCSV}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-turquesa text-marino px-4 py-2.5 text-base font-bold active:scale-[0.99] transition"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <path d="M7 10l5 5 5-5M12 15V3" />
          </svg>
          Descargar CSV
        </button>
      </div>

      {/* Tarjeta por mes */}
      {conActividad.length === 0 ? (
        <p className="text-marino/60 text-lg text-center py-8">
          Aún no hay ingresos registrados en este periodo.
        </p>
      ) : (
        conActividad.map((f) => (
          <div key={`${f.year}-${f.month}`} className="rounded-xl2 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-marino">
                {nombreMesAnioCap(f.year, f.month)}
              </h3>
              <span className="text-base text-marino/50">
                {f.numReservas} {f.numReservas === 1 ? 'reservación' : 'reservaciones'}
              </span>
            </div>

            <dl className="space-y-2.5">
              <FilaMonto etiqueta="Ingresos brutos" valor={formatMoneda(f.bruto)} />
              <FilaMonto
                etiqueta="Comisión de la empresa"
                valor={`− ${formatMoneda(f.comision)}`}
                tenue
              />
              <div className="border-t border-gray-100 pt-2.5">
                <FilaMonto
                  etiqueta="Neto para usted"
                  valor={formatMoneda(f.neto)}
                  destacado
                />
              </div>
            </dl>
          </div>
        ))
      )}
    </div>
  );
}

function FilaMonto({ etiqueta, valor, destacado, tenue }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className={`text-base ${destacado ? 'font-bold text-marino' : 'text-marino/60'}`}>
        {etiqueta}
      </dt>
      <dd
        className={`text-base tabular-nums ${
          destacado
            ? 'font-extrabold text-turquesa text-lg'
            : tenue
            ? 'text-marino/50'
            : 'text-marino font-semibold'
        }`}
      >
        {valor}
      </dd>
    </div>
  );
}
