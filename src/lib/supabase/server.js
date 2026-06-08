import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

// Cliente de Supabase para Server Components y rutas.
// Lee la sesión desde las cookies. Como hay Row Level Security activo,
// cada consulta devuelve únicamente los datos del propietario logueado.
export function crearClienteServidor() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Llamado desde un Server Component: el refresco de sesión
            // lo maneja el middleware, así que se puede ignorar.
          }
        },
      },
    }
  );
}
