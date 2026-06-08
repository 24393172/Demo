'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function manejarEnvio(e) {
    e.preventDefault();
    setError('');
    setCargando(true);

    const supabase = crearClienteNavegador();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setError('Correo o contraseña incorrectos. Intente de nuevo.');
      setCargando(false);
      return;
    }

    // Sesión iniciada: vamos al inicio. refresh() para que el servidor lea la cookie.
    router.push('/inicio');
    router.refresh();
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-marino">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-turquesa flex items-center justify-center text-3xl">
            🏖️
          </div>
          <h1 className="text-2xl font-bold text-white">Su Propiedad</h1>
          <p className="text-marino-suave/80 mt-2 text-base">
            Vea en tiempo real lo que pasa en su departamento
          </p>
        </div>

        <form
          onSubmit={manejarEnvio}
          className="bg-white rounded-xl2 shadow-xl p-6 space-y-5"
        >
          <div>
            <label
              htmlFor="email"
              className="block text-base font-semibold text-marino mb-2"
            >
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="usted@correo.com"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base text-marino focus:border-turquesa focus:ring-2 focus:ring-turquesa/40 outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-base font-semibold text-marino mb-2"
            >
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base text-marino focus:border-turquesa focus:ring-2 focus:ring-turquesa/40 outline-none"
            />
          </div>

          {error && (
            <p className="text-red-600 text-base bg-red-50 rounded-lg px-4 py-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-xl bg-turquesa py-3.5 text-base font-bold text-marino disabled:opacity-60 active:scale-[0.99] transition"
          >
            {cargando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <p className="text-center text-marino-suave/70 text-sm mt-6">
          ¿Problemas para entrar? Escríbanos por WhatsApp.
        </p>
      </div>
    </main>
  );
}
