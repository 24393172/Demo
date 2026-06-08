import { redirect } from 'next/navigation';
import { crearClienteServidor } from '@/lib/supabase/server';
import NavInferior from '@/components/NavInferior';
import SelectorPropiedad from '@/components/SelectorPropiedad';
import CerrarSesion from '@/components/CerrarSesion';

export default async function PortalLayout({ children }) {
  const supabase = crearClienteServidor();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Respaldo: el middleware ya protege estas rutas, pero por si acaso.
  if (!user) redirect('/login');

  const { data: propiedades } = await supabase
    .from('propiedades')
    .select('id, nombre, zona')
    .order('created_at', { ascending: true });

  const lista = propiedades || [];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Encabezado fijo */}
      <header className="sticky top-0 z-30 bg-marino text-white">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <SelectorPropiedad propiedades={lista} />
          <CerrarSesion />
        </div>
      </header>

      {/* Contenido */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-5 safe-bottom">
        {lista.length === 0 ? (
          <div className="mt-16 text-center text-marino/70">
            <p className="text-lg font-semibold">Aún no hay propiedades asignadas a su cuenta.</p>
            <p className="mt-2">En cuanto registremos su departamento, aparecerá aquí.</p>
          </div>
        ) : (
          children
        )}
      </main>

      <NavInferior />
    </div>
  );
}
