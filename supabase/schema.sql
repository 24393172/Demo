-- ============================================================
-- SCHEMA — Portal del Propietario (A1)
-- Property Management Cancún · Supabase
-- Ejecutar completo en: Supabase → SQL Editor
-- ============================================================
-- Compatible con el schema unificado del sistema (A1/A2/A3).
-- El portal solo LEE datos; la escritura la hacen otras piezas.
-- ============================================================

-- ---------- TABLAS ----------

create table if not exists propiedades (
  id             uuid default gen_random_uuid() primary key,
  propietario_id uuid references auth.users(id) on delete cascade,
  nombre         text not null,
  zona           text,
  direccion      text,
  plataformas    text[] default '{}',        -- ['airbnb','booking','vrbo']
  plan           text default 'completo',    -- basico | completo | premium
  activa         boolean default true,
  created_at     timestamptz default now()
);

create table if not exists reservaciones (
  id               uuid default gen_random_uuid() primary key,
  propiedad_id     uuid references propiedades(id) on delete cascade,
  plataforma       text,                     -- airbnb | booking | vrbo | directo | bloqueo
  huesped_inicial  text,                     -- solo la 1ra letra del nombre (privacidad)
  num_huespedes    integer,
  fecha_checkin    date not null,
  fecha_checkout   date not null,
  noches           integer generated always as (fecha_checkout - fecha_checkin) stored,
  tarifa_bruta     decimal(10,2) default 0,  -- lo que cobró la plataforma
  comision_empresa decimal(10,2) default 0,  -- lo que retiene la empresa
  neto_propietario decimal(10,2) default 0,  -- lo que recibe el dueño
  estado           text default 'confirmada', -- confirmada | completada | cancelada
  estado_pago      text default 'pagado',     -- pagado | pendiente
  created_at       timestamptz default now()
);

create table if not exists limpiezas (
  id               uuid default gen_random_uuid() primary key,
  propiedad_id     uuid references propiedades(id) on delete cascade,
  limpiador_nombre text not null,
  tipo_servicio    text,                     -- entre_huespedes | profunda | salida
  fecha            date not null,
  hora_inicio      time,
  hora_fin         time,
  fotos            text[] default '{}',      -- URLs (orden: Sala, Cocina, Baño, Recámara)
  notas            text,
  latitud          decimal(10,8),
  longitud         decimal(11,8),
  created_at       timestamptz default now()
);

create table if not exists incidencias (
  id               uuid default gen_random_uuid() primary key,
  propiedad_id     uuid references propiedades(id) on delete cascade,
  fecha            date not null,
  descripcion      text not null,
  fotos_problema   text[] default '{}',
  fotos_resolucion text[] default '{}',
  costo            decimal(10,2),
  estado           text default 'abierta',   -- abierta | en_progreso | resuelta
  created_at       timestamptz default now()
);

-- ---------- MIGRACIONES (BD existente) ----------
-- Si las tablas ya existían de una versión anterior, "create table if not
-- exists" no agrega columnas nuevas. Estas líneas las añaden de forma segura.
alter table reservaciones add column if not exists num_huespedes integer;
alter table reservaciones add column if not exists estado_pago   text default 'pagado';
alter table reservaciones add column if not exists comision_empresa decimal(10,2) default 0;
alter table reservaciones add column if not exists neto_propietario decimal(10,2) default 0;
alter table propiedades   add column if not exists direccion text;
alter table propiedades   add column if not exists plan text default 'completo';

-- ---------- ROW LEVEL SECURITY ----------
-- Cada propietario ve ÚNICAMENTE los datos de sus propiedades.

alter table propiedades   enable row level security;
alter table reservaciones enable row level security;
alter table limpiezas     enable row level security;
alter table incidencias   enable row level security;

drop policy if exists "propietario_ve_sus_propiedades" on propiedades;
create policy "propietario_ve_sus_propiedades"
  on propiedades for select
  using (propietario_id = auth.uid());

drop policy if exists "propietario_ve_sus_reservaciones" on reservaciones;
create policy "propietario_ve_sus_reservaciones"
  on reservaciones for select
  using (propiedad_id in (select id from propiedades where propietario_id = auth.uid()));

drop policy if exists "propietario_ve_sus_limpiezas" on limpiezas;
create policy "propietario_ve_sus_limpiezas"
  on limpiezas for select
  using (propiedad_id in (select id from propiedades where propietario_id = auth.uid()));

drop policy if exists "propietario_ve_sus_incidencias" on incidencias;
create policy "propietario_ve_sus_incidencias"
  on incidencias for select
  using (propiedad_id in (select id from propiedades where propietario_id = auth.uid()));

-- ---------- STORAGE ----------
-- Crear manualmente en Supabase → Storage:
--   Bucket: fotos-limpiezas  (Public: true)
-- Las fotos de la demo usan URLs externas; en producción viven aquí.
