'use client';

import { useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export default function SelectorPropiedad({ propiedades }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [abierto, setAbierto] = useState(false);

  if (!propiedades || propiedades.length === 0) {
    return <div className="font-bold text-lg">Su Propiedad</div>;
  }

  const propId = searchParams.get('prop');
  const activa =
    propiedades.find((p) => p.id === propId) || propiedades[0];

  // Una sola propiedad: solo mostramos el nombre, sin selector.
  if (propiedades.length === 1) {
    return (
      <div className="min-w-0">
        <h1 className="font-bold text-lg leading-tight truncate">{activa.nombre}</h1>
        {activa.zona && (
          <p className="text-marino-suave/70 text-sm truncate">{activa.zona}</p>
        )}
      </div>
    );
  }

  function elegir(id) {
    setAbierto(false);
    router.push(`${pathname}?prop=${id}`);
  }

  return (
    <div className="relative min-w-0">
      <button
        onClick={() => setAbierto((v) => !v)}
        className="flex items-center gap-2 min-w-0 text-left"
      >
        <div className="min-w-0">
          <h1 className="font-bold text-lg leading-tight truncate">{activa.nombre}</h1>
          {activa.zona && (
            <p className="text-marino-suave/70 text-sm truncate">{activa.zona}</p>
          )}
        </div>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {abierto && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setAbierto(false)}
          />
          <div className="absolute left-0 top-full mt-2 z-50 w-64 bg-white text-marino rounded-xl shadow-xl border border-gray-100 overflow-hidden aparecer">
            <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-marino/50 bg-gray-50">
              Sus propiedades
            </p>
            {propiedades.map((p) => (
              <button
                key={p.id}
                onClick={() => elegir(p.id)}
                className={`w-full text-left px-4 py-3 hover:bg-turquesa-suave transition ${
                  p.id === activa.id ? 'bg-turquesa-suave' : ''
                }`}
              >
                <div className="font-semibold">{p.nombre}</div>
                {p.zona && <div className="text-sm text-marino/60">{p.zona}</div>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
