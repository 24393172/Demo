import { actualizarSesion } from '@/lib/supabase/middleware';

export async function middleware(request) {
  return await actualizarSesion(request);
}

export const config = {
  matcher: [
    /*
     * Aplica a todas las rutas EXCEPTO:
     * - _next/static, _next/image (archivos internos de Next)
     * - favicon e imágenes/íconos
     */
    '/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
