'use client';

import { useState } from 'react';
import { formatFechaLarga, formatMoneda } from '@/lib/formato';

const ESTADOS = {
  abierta: { texto: 'Abierta', clase: 'bg-amber-100 text-amber-700', punto: 'bg-amber-500' },
  en_progreso: { texto: 'En progreso', clase: 'bg-blue-100 text-blue-700', punto: 'bg-blue-500' },
  resuelta: { texto: 'Resuelta', clase: 'bg-turquesa-suave text-turquesa', punto: 'bg-turquesa' },
};

export default function Incidencias({ incidencias }) {
  const [abierta, setAbierta] = useState(null); // id expandido
  const [foto, setFoto] = useState(null); // url en pantalla completa

  if (!incidencias || incidencias.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-4xl mb-2">✅</p>
        <p className="text-marino/60 text-lg">
          No hay incidencias. Todo en orden en su departamento.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {incidencias.map((inc) => {
        const estado = ESTADOS[inc.estado] || ESTADOS.abierta;
        const expandida = abierta === inc.id;
        return (
          <div key={inc.id} className="rounded-xl2 bg-white shadow-sm overflow-hidden">
            <button
              onClick={() => setAbierta(expandida ? null : inc.id)}
              className="w-full text-left p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-marino/50">{formatFechaLarga(inc.fecha)}</p>
                  <p className="font-bold text-marino text-lg mt-0.5 leading-snug">
                    {inc.descripcion}
                  </p>
                </div>
                <span
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${estado.clase}`}
                >
                  <span className={`w-2 h-2 rounded-full ${estado.punto}`} />
                  {estado.texto}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between">
                {inc.costo != null && Number(inc.costo) > 0 ? (
                  <span className="text-base text-marino/70">
                    Costo de reparación:{' '}
                    <span className="font-bold text-marino">{formatMoneda(inc.costo)}</span>
                  </span>
                ) : (
                  <span className="text-base text-marino/50">Sin costo registrado</span>
                )}
                <span className="text-turquesa text-base font-semibold flex items-center gap-1">
                  {expandida ? 'Ocultar' : 'Ver fotos'}
                  <svg
                    width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    className={`transition ${expandida ? 'rotate-180' : ''}`}
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </div>
            </button>

            {expandida && (
              <div className="px-5 pb-5 space-y-4 aparecer">
                <GrupoFotos
                  titulo="El problema"
                  fotos={inc.fotos_problema}
                  onAbrir={setFoto}
                  vacio="No se adjuntaron fotos del problema."
                />
                <GrupoFotos
                  titulo="La solución"
                  fotos={inc.fotos_resolucion}
                  onAbrir={setFoto}
                  vacio={
                    inc.estado === 'resuelta'
                      ? 'No se adjuntaron fotos de la solución.'
                      : 'Aún en proceso de resolución.'
                  }
                />
              </div>
            )}
          </div>
        );
      })}

      {foto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3"
          onClick={() => setFoto(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt="Foto de la incidencia" className="max-h-full max-w-full object-contain rounded-lg" />
          <button
            aria-label="Cerrar"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white text-xl flex items-center justify-center"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

function GrupoFotos({ titulo, fotos, onAbrir, vacio }) {
  const lista = fotos || [];
  return (
    <div>
      <h4 className="text-base font-semibold text-marino mb-2">{titulo}</h4>
      {lista.length === 0 ? (
        <p className="text-sm text-marino/50">{vacio}</p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {lista.map((url, i) => (
            <button
              key={i}
              onClick={() => onAbrir(url)}
              className="aspect-square rounded-lg overflow-hidden bg-marino-suave"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`${titulo} ${i + 1}`} loading="lazy" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
