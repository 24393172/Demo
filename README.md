# Portal del Propietario — Property Management Cancún (A1)

Portal web donde los dueños de departamentos en renta vacacional ven **en tiempo real** lo que pasa en su propiedad: estado actual, reservaciones, ingresos, fotos de limpieza verificadas con GPS e incidencias.

Cada propietario ve **únicamente** sus propiedades (multi-tenant con Row Level Security de Supabase).

## Stack

- **Next.js 14** (App Router) + **Tailwind CSS**
- **Supabase** (Auth + Postgres + Storage)
- Deploy en **Vercel** (free tier)

## Pantallas

| Sección | Qué muestra |
|---------|-------------|
| **Inicio** | Estado actual (ocupada/disponible), próxima llegada, ingresos del mes vs. mes anterior, ocupación vs. promedio de 3 meses |
| **Calendario** | Vista mensual: días ocupados / disponibles / bloqueados. Toque una reservación para ver iniciales del huésped, fechas, tarifa y estado de pago |
| **Historial** | 3 pestañas: **Ingresos** (tabla de 6 meses + descarga CSV), **Limpiezas** (galería con fotos por cuarto y sello GPS), **Incidencias** (problema y solución con fotos) |

---

## Puesta en marcha (≈10 minutos)

### 1. Instalar dependencias
```bash
npm install
```

### 2. Variables de entorno
Copie `.env.example` a `.env.local` y ponga sus credenciales de Supabase
(Supabase → Project Settings → API):
```
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```
> Este repo ya incluye un `.env.local` con el proyecto de demo.

### 3. Crear las tablas
En Supabase → **SQL Editor**, pegue y ejecute el contenido de
[`supabase/schema.sql`](supabase/schema.sql). Crea las tablas, activa RLS y las políticas.

### 4. Crear los usuarios demo
En Supabase → **Authentication → Users → Add user** (Auto Confirm User ✅):

| Email | Contraseña |
|-------|-----------|
| `carlos@demo.com` | `demo1234` |
| `maria@demo.com`  | `demo1234` |

### 5. Cargar datos de prueba
En **SQL Editor**, ejecute [`supabase/seed.sql`](supabase/seed.sql).
Busca a los usuarios por correo, así que **no hay que copiar UUIDs a mano**.
Crea: 2 propiedades, ~23 reservaciones (6 meses), 10 limpiezas y 2 incidencias.
Es idempotente: puede volver a correrlo cuando quiera.

### 6. Correr en local
```bash
npm run dev
```
Abra http://localhost:3000 y entre con `carlos@demo.com` / `demo1234`.

---

## Agregar una propiedad nueva a un propietario existente

En **SQL Editor** (sustituya el correo y los datos):
```sql
insert into propiedades (propietario_id, nombre, zona, plataformas, plan)
select id, 'Nombre del depa', 'SM 3 · Centro', array['airbnb'], 'completo'
from auth.users where email = 'correo-del-propietario@ejemplo.com';
```
Listo: el propietario la verá en su selector de propiedades al entrar.

## Deploy en Vercel

1. Suba el repo a GitHub.
2. En Vercel → **New Project** → importe el repo (raíz = `portal-propietarios`).
3. Agregue las 2 variables de entorno (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
4. Deploy. Auto-deploy en cada push.

## Notas

- Las **fotos de la demo** usan URLs de placeholder (Unsplash). En producción las
  sube la PWA del limpiador (componente A2) al bucket `fotos-limpiezas` de Supabase.
- El portal es **solo lectura**: el propietario nunca modifica datos.
- Todo en **español de México**, mobile-first, fuente mínima 16px.
