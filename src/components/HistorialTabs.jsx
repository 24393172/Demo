'use client';

import { useState } from 'react';
import TablaIngresos from './TablaIngresos';
import GaleriaLimpiezas from './GaleriaLimpiezas';
import Incidencias from './Incidencias';

const TABS = [
  { id: 'ingresos', etiqueta: 'Ingresos' },
  { id: 'limpiezas', etiqueta: 'Limpiezas' },
  { id: 'incidencias', etiqueta: 'Incidencias' },
];

export default function HistorialTabs({ nombrePropiedad, ingresos, limpiezas, incidencias }) {
  const [activo, setActivo] = useState('ingresos');

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto sin-scrollbar -mx-1 px-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActivo(t.id)}
            className={`shrink-0 rounded-full px-5 py-2.5 text-base font-semibold transition ${
              activo === t.id
                ? 'bg-marino text-white shadow-sm'
                : 'bg-white text-marino/60 border border-gray-200'
            }`}
          >
            {t.etiqueta}
            {t.id === 'incidencias' && incidencias.length > 0 && (
              <span className="ml-1.5 text-sm opacity-80">({incidencias.length})</span>
            )}
          </button>
        ))}
      </div>

      {activo === 'ingresos' && (
        <TablaIngresos filas={ingresos} nombrePropiedad={nombrePropiedad} />
      )}
      {activo === 'limpiezas' && <GaleriaLimpiezas limpiezas={limpiezas} />}
      {activo === 'incidencias' && <Incidencias incidencias={incidencias} />}
    </div>
  );
}
