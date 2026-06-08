'use client';

import { useState } from 'react';
import { formatFechaLarga, formatHora } from '@/lib/formato';

// Orden fijo de las fotos de cada limpieza
const ETIQUETAS = ['Sala', 'Cocina', 'Baño', 'Recámara'];

function etiquetaFoto(i) {
  return ETIQUETAS[i] || `Foto ${i + 1}`;
}

export default function GaleriaLimpiezas({ limpiezas }) {
  const [visor, setVisor] = useState(null); // { limpieza, indice }

  if (!limpiezas || limpiezas.length === 0) {
    return (
      <p className="text-marino/60 text-lg text-center py-8">
        Todavía no hay limpiezas registradas para su departamento.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {limpiezas.map((l) => (
        <div key={l.id} className="rounded-xl2 bg-white p-4 shadow-sm">
          {/* Encabezado */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 rounded-full bg-turquesa-suave text-turquesa flex items-center justify-center text-lg font-bold shrink-0">
              🧹
            </div>
            <div className="min-w-0">
              <p className="font-bold text-marino leading-tight">
                {formatFechaLarga(l.fecha)}
              </p>
              <p className="text-marino/60 text-base">
                {formatHora(l.hora_inicio)}
                {l.hora_fin ? ` – ${formatHora(l.hora_fin)}` : ''} · {l.limpiador_nombre}
              </p>
            </div>
          </div>

          {/* Fotos en cuadrícula 2×2, orden fijo */}
          <div className="grid grid-cols-2 gap-2">
            {(l.fotos || []).slice(0, 4).map((url, i) => (
              <button
                key={i}
                onClick={() => setVisor({ limpieza: l, indice: i })}
                className="relative aspect-[4/3] rounded-xl overflow-hidden bg-marino-suave group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`${etiquetaFoto(i)} — limpieza`}
                  loading="lazy"
                  className="w-full h-full object-cover group-active:scale-105 transition"
                />
                <span className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/65 to-transparent px-2.5 py-1.5 text-white text-sm font-semibold text-left">
                  {etiquetaFoto(i)}
                </span>
                <span className="absolute top-1.5 right-1.5 bg-white/90 text-turquesa rounded-full px-1.5 py-0.5 text-[11px] font-bold flex items-center gap-0.5">
                  📍 GPS
                </span>
              </button>
            ))}
          </div>

          {l.notas && (
            <p className="mt-3 text-base text-marino/70 bg-marino-suave/60 rounded-lg px-3 py-2">
              {l.notas}
            </p>
          )}
        </div>
      ))}

      {visor && (
        <Visor
          limpieza={visor.limpieza}
          indice={visor.indice}
          onCambiar={(indice) => setVisor({ ...visor, indice })}
          onCerrar={() => setVisor(null)}
        />
      )}
    </div>
  );
}

function Visor({ limpieza, indice, onCambiar, onCerrar }) {
  const fotos = limpieza.fotos || [];
  const total = fotos.length;
  const url = fotos[indice];

  function anterior(e) {
    e.stopPropagation();
    onCambiar((indice - 1 + total) % total);
  }
  function siguiente(e) {
    e.stopPropagation();
    onCambiar((indice + 1) % total);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col" onClick={onCerrar}>
      {/* Barra superior */}
      <div className="flex items-center justify-between p-4 text-white" onClick={(e) => e.stopPropagation()}>
        <div>
          <p className="font-bold text-lg">{etiquetaFoto(indice)}</p>
          <p className="text-white/70 text-sm">
            {formatFechaLarga(limpieza.fecha)} · {formatHora(limpieza.hora_inicio)}
          </p>
        </div>
        <button
          onClick={onCerrar}
          aria-label="Cerrar"
          className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center text-white text-xl"
        >
          ✕
        </button>
      </div>

      {/* Imagen */}
      <div className="flex-1 flex items-center justify-center px-2 relative" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={etiquetaFoto(indice)} className="max-h-full max-w-full object-contain rounded-lg" />

        {total > 1 && (
          <>
            <button
              onClick={anterior}
              aria-label="Foto anterior"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center text-2xl"
            >
              ‹
            </button>
            <button
              onClick={siguiente}
              aria-label="Foto siguiente"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center text-2xl"
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Pie con verificación GPS */}
      <div className="p-4 flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
        <span className="inline-flex items-center gap-1.5 bg-turquesa text-marino rounded-full px-4 py-2 text-base font-bold">
          📍 Verificada con GPS
        </span>
      </div>
    </div>
  );
}
