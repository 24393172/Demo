import { redirect } from 'next/navigation';

// La raíz redirige al inicio; el middleware se encarga de mandar al login
// si no hay sesión activa.
export default function Home() {
  redirect('/inicio');
}
