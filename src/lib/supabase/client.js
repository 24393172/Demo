import { createBrowserClient } from '@supabase/ssr';

// Cliente de Supabase para componentes del navegador (login, logout, etc.).
// La sesión se guarda en cookies para que persista al refrescar la página.
export function crearClienteNavegador() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
