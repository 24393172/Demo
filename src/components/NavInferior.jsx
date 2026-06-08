'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

const SECCIONES = [
  { href: '/inicio', etiqueta: 'Inicio', icono: IconoCasa },
  { href: '/calendario', etiqueta: 'Calendario', icono: IconoCalendario },
  { href: '/historial', etiqueta: 'Historial', icono: IconoHistorial },
];

export default function NavInferior() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // Conserva la propiedad seleccionada al cambiar de sección
  const prop = searchParams.get('prop');
  const query = prop ? `?prop=${prop}` : '';

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 shadow-[0_-2px_12px_rgba(10,37,64,0.06)]">
      <div className="max-w-2xl mx-auto grid grid-cols-3">
        {SECCIONES.map(({ href, etiqueta, icono: Icono }) => {
          const activo = pathname === href;
          return (
            <Link
              key={href}
              href={`${href}${query}`}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-sm font-semibold transition ${
                activo ? 'text-turquesa' : 'text-marino/50'
              }`}
              style={{ paddingBottom: 'calc(0.625rem + env(safe-area-inset-bottom))' }}
            >
              <Icono activo={activo} />
              <span>{etiqueta}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function IconoCasa({ activo }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={activo ? 2.4 : 2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </svg>
  );
}

function IconoCalendario({ activo }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={activo ? 2.4 : 2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
      <path d="M3 9h18M8 3v3M16 3v3" />
    </svg>
  );
}

function IconoHistorial({ activo }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={activo ? 2.4 : 2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 5h18M3 12h18M3 19h12" />
    </svg>
  );
}
