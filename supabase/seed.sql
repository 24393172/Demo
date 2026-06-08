-- ============================================================
-- SEED — Datos de prueba del Portal del Propietario
-- ============================================================
-- REQUISITO PREVIO: crear en Supabase → Authentication → Users:
--     carlos@demo.com   (contraseña sugerida: demo1234)
--     maria@demo.com    (contraseña sugerida: demo1234)
--
-- Después, ejecutar TODO este archivo en SQL Editor.
-- Es idempotente: se puede volver a correr (borra y recrea los datos demo).
-- Todas las fechas son relativas a CURRENT_DATE, así la demo siempre
-- muestra una propiedad "ocupada hoy" y una "próxima llegada".
-- ============================================================

do $$
declare
  carlos_id uuid;
  maria_id  uuid;
  p_carlos  uuid;
  p_maria   uuid;

  -- Fotos de limpieza (orden fijo: Sala, Cocina, Baño, Recámara)
  f_sala     text := 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=70';
  f_cocina   text := 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=70';
  f_bano     text := 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=800&q=70';
  f_recamara text := 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=70';
  fset       text[];

  -- Fotos de incidencias
  foco_prob   text := 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=70';
  foco_res    text := 'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?auto=format&fit=crop&w=800&q=70';
  mueble_1    text := 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?auto=format&fit=crop&w=800&q=70';
  mueble_2    text := 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=800&q=70';

  -- Cancún, zona hotelera (GPS aprox.)
  lat numeric := 21.1619;
  lon numeric := -86.8515;
begin
  select id into carlos_id from auth.users where email = 'carlos@demo.com';
  select id into maria_id  from auth.users where email = 'maria@demo.com';

  if carlos_id is null or maria_id is null then
    raise exception 'Falta crear los usuarios. Ve a Authentication → Users y crea carlos@demo.com y maria@demo.com, luego corre el seed.';
  end if;

  fset := array[f_sala, f_cocina, f_bano, f_recamara];

  -- Reinicio idempotente (cascade borra reservaciones, limpiezas e incidencias)
  delete from propiedades where propietario_id in (carlos_id, maria_id);

  -- ========================= PROPIEDADES =========================
  insert into propiedades (propietario_id, nombre, zona, direccion, plataformas, plan)
  values (carlos_id, 'Departamento Ocean Front', 'SM 5 · Zona Hotelera',
          'Blvd. Kukulcán Km 9, Cancún, Q.R.', array['airbnb','booking','vrbo'], 'premium')
  returning id into p_carlos;

  insert into propiedades (propietario_id, nombre, zona, direccion, plataformas, plan)
  values (maria_id, 'Suite Laguna Azul', 'SM 4 · Centro',
          'Av. Bonampak 120, Cancún, Q.R.', array['airbnb','booking'], 'completo')
  returning id into p_maria;

  -- ===================== RESERVACIONES — CARLOS =====================
  insert into reservaciones
    (propiedad_id, plataforma, huesped_inicial, num_huespedes, fecha_checkin, fecha_checkout, tarifa_bruta, estado, estado_pago)
  values
  -- Mes -5
  (p_carlos,'airbnb','J',2,(date_trunc('month',current_date)-interval '5 month')::date+2, (date_trunc('month',current_date)-interval '5 month')::date+7, 13500,'completada','pagado'),
  (p_carlos,'booking','M',3,(date_trunc('month',current_date)-interval '5 month')::date+12,(date_trunc('month',current_date)-interval '5 month')::date+16,11200,'completada','pagado'),
  (p_carlos,'airbnb','R',4,(date_trunc('month',current_date)-interval '5 month')::date+20,(date_trunc('month',current_date)-interval '5 month')::date+27,18900,'completada','pagado'),
  -- Mes -4
  (p_carlos,'vrbo','S',2,(date_trunc('month',current_date)-interval '4 month')::date+3, (date_trunc('month',current_date)-interval '4 month')::date+8, 14000,'completada','pagado'),
  (p_carlos,'airbnb','L',2,(date_trunc('month',current_date)-interval '4 month')::date+14,(date_trunc('month',current_date)-interval '4 month')::date+18,10800,'completada','pagado'),
  (p_carlos,'directo','P',5,(date_trunc('month',current_date)-interval '4 month')::date+22,(date_trunc('month',current_date)-interval '4 month')::date+26,12400,'completada','pagado'),
  -- Mes -3
  (p_carlos,'airbnb','G',3,(date_trunc('month',current_date)-interval '3 month')::date+1, (date_trunc('month',current_date)-interval '3 month')::date+6, 15500,'completada','pagado'),
  (p_carlos,'booking','A',2,(date_trunc('month',current_date)-interval '3 month')::date+10,(date_trunc('month',current_date)-interval '3 month')::date+15,13750,'completada','pagado'),
  (p_carlos,'airbnb','T',4,(date_trunc('month',current_date)-interval '3 month')::date+19,(date_trunc('month',current_date)-interval '3 month')::date+24,16250,'completada','pagado'),
  -- Mes -2
  (p_carlos,'vrbo','C',2,(date_trunc('month',current_date)-interval '2 month')::date+4, (date_trunc('month',current_date)-interval '2 month')::date+9, 14250,'completada','pagado'),
  (p_carlos,'airbnb','F',6,(date_trunc('month',current_date)-interval '2 month')::date+13,(date_trunc('month',current_date)-interval '2 month')::date+20,21000,'completada','pagado'),
  (p_carlos,'booking','D',2,(date_trunc('month',current_date)-interval '2 month')::date+24,(date_trunc('month',current_date)-interval '2 month')::date+28,11600,'completada','pagado'),
  -- Mes -1
  (p_carlos,'airbnb','N',3,(date_trunc('month',current_date)-interval '1 month')::date+2, (date_trunc('month',current_date)-interval '1 month')::date+7, 15000,'completada','pagado'),
  (p_carlos,'directo','E',4,(date_trunc('month',current_date)-interval '1 month')::date+11,(date_trunc('month',current_date)-interval '1 month')::date+16,16500,'completada','pagado'),
  (p_carlos,'airbnb','H',2,(date_trunc('month',current_date)-interval '1 month')::date+21,(date_trunc('month',current_date)-interval '1 month')::date+26,13250,'completada','pagado'),
  -- Mes actual: una estancia ya terminada al inicio del mes
  (p_carlos,'airbnb','O',2, date_trunc('month',current_date)::date+1, date_trunc('month',current_date)::date+5, 11200,'completada','pagado'),
  -- OCUPADA HOY (entró hace 2 días, sale en 3)
  (p_carlos,'airbnb','B',2, current_date-2, current_date+3, 13500,'confirmada','pagado'),
  -- PRÓXIMA LLEGADA (en 6 días)
  (p_carlos,'booking','V',4, current_date+6, current_date+11, 14250,'confirmada','pendiente'),
  -- Fechas bloqueadas por el propietario
  (p_carlos,'bloqueo',null,null, current_date+13, current_date+16, 0,'confirmada','pagado');

  -- ===================== RESERVACIONES — MARÍA =====================
  insert into reservaciones
    (propiedad_id, plataforma, huesped_inicial, num_huespedes, fecha_checkin, fecha_checkout, tarifa_bruta, estado, estado_pago)
  values
  (p_maria,'airbnb','K',2,(date_trunc('month',current_date)-interval '2 month')::date+5, (date_trunc('month',current_date)-interval '2 month')::date+9, 9800,'completada','pagado'),
  (p_maria,'booking','W',3,(date_trunc('month',current_date)-interval '1 month')::date+12,(date_trunc('month',current_date)-interval '1 month')::date+17,12500,'completada','pagado'),
  (p_maria,'airbnb','Z',2, date_trunc('month',current_date)::date+2, date_trunc('month',current_date)::date+6, 10400,'completada','pagado'),
  (p_maria,'directo','Q',2, current_date+9, current_date+13, 11000,'confirmada','pendiente');

  -- Comisión 20% / neto 80% (las fechas bloqueadas quedan en 0)
  update reservaciones
     set comision_empresa = round(tarifa_bruta * 0.20, 2),
         neto_propietario = round(tarifa_bruta * 0.80, 2)
   where propiedad_id in (p_carlos, p_maria)
     and plataforma <> 'bloqueo';

  -- ========================= LIMPIEZAS — CARLOS (8) =========================
  insert into limpiezas (propiedad_id, limpiador_nombre, tipo_servicio, fecha, hora_inicio, hora_fin, fotos, notas, latitud, longitud) values
  (p_carlos,'María G.','entre_huespedes', current_date-1,  '11:00','13:15', fset, 'Departamento listo para los siguientes huéspedes. Se repusieron amenities.', lat, lon),
  (p_carlos,'José R.', 'salida',          current_date-8,  '10:30','12:45', fset, 'Se detectó un rayón en la mesa de centro (ver incidencias).', lat, lon),
  (p_carlos,'Ana L.',  'entre_huespedes', current_date-15, '12:00','14:10', fset, null, lat, lon),
  (p_carlos,'María G.','profunda',        current_date-22, '09:30','12:30', fset, 'Limpieza profunda mensual. Todo en orden.', lat, lon),
  (p_carlos,'José R.', 'entre_huespedes', current_date-29, '11:15','13:20', fset, 'Se repuso el foco de la sala (incidencia resuelta).', lat, lon),
  (p_carlos,'Ana L.',  'salida',          current_date-36, '10:00','12:05', fset, null, lat, lon),
  (p_carlos,'María G.','entre_huespedes', current_date-43, '11:45','13:50', fset, 'Todo en orden.', lat, lon),
  (p_carlos,'José R.', 'entre_huespedes', current_date-50, '12:30','14:40', fset, null, lat, lon);

  -- ========================= LIMPIEZAS — MARÍA (2) =========================
  insert into limpiezas (propiedad_id, limpiador_nombre, tipo_servicio, fecha, hora_inicio, hora_fin, fotos, notas, latitud, longitud) values
  (p_maria,'Ana L.',  'entre_huespedes', current_date-5,  '11:00','13:00', fset, 'Suite lista. Todo en orden.', lat, lon),
  (p_maria,'María G.','salida',          current_date-19, '10:15','12:20', fset, null, lat, lon);

  -- ========================= INCIDENCIAS — CARLOS (2) =========================
  -- 1) Resuelta: foco fundido (con costo y foto de la solución)
  insert into incidencias (propiedad_id, fecha, descripcion, fotos_problema, fotos_resolucion, costo, estado)
  values (p_carlos, current_date-29,
          'Foco fundido en la lámpara de la sala',
          array[foco_prob], array[foco_res], 180.00, 'resuelta');

  -- 2) Abierta: mueble rayado (solo foto del problema, sin costo aún)
  insert into incidencias (propiedad_id, fecha, descripcion, fotos_problema, fotos_resolucion, costo, estado)
  values (p_carlos, current_date-8,
          'Rayón en la mesa de centro de la sala',
          array[mueble_1, mueble_2], '{}', null, 'abierta');

  raise notice 'Seed completado: 2 propiedades, % reservaciones, 10 limpiezas, 2 incidencias.',
    (select count(*) from reservaciones where propiedad_id in (p_carlos, p_maria));
end $$;
