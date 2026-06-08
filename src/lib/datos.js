// Lógica de negocio pura: estado de la propiedad, ingresos y ocupación.
// No importa Supabase ni nada del servidor — recibe arreglos ya consultados,
// así se puede usar también desde componentes del navegador (calendario).

import { parseFecha } from './formato';

const UN_DIA = 24 * 60 * 60 * 1000;

// Una reservación "real" que genera ingresos y cuenta como ocupación.
function esReserva(r) {
  return r.plataforma !== 'bloqueo' && r.estado !== 'cancelada';
}

function esBloqueo(r) {
  return r.plataforma === 'bloqueo';
}

function diasEnMes(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

// ¿La reservación ocupa la noche de la fecha `dia`?
// Una estancia ocupa de check-in hasta check-out − 1 (la noche de salida ya no).
export function reservaCubreNoche(r, dia) {
  const inicio = parseFecha(r.fecha_checkin);
  const fin = parseFecha(r.fecha_checkout);
  return dia >= inicio && dia < fin;
}

// Estado actual: ocupada hasta X, o disponible desde Y.
export function estadoActual(reservaciones, hoy = new Date()) {
  const hoyMid = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

  // ¿Hay un huésped ahora mismo?
  const ocupacion = reservaciones
    .filter(esReserva)
    .find((r) => reservaCubreNoche(r, hoyMid));

  if (ocupacion) {
    return {
      ocupada: true,
      hasta: ocupacion.fecha_checkout,
      reserva: ocupacion,
    };
  }

  // Disponible: ¿desde cuándo? (último check-out pasado, o desde hoy)
  const checkoutsPasados = reservaciones
    .filter(esReserva)
    .map((r) => parseFecha(r.fecha_checkout))
    .filter((f) => f <= hoyMid)
    .sort((a, b) => b - a);

  const desde = checkoutsPasados[0] || hoyMid;
  return { ocupada: false, desde };
}

// Próximo check-in a partir de hoy (incluye una ocupación en curso que aún no
// ha llegado, pero principalmente el siguiente huésped que llega).
export function proximoCheckin(reservaciones, hoy = new Date()) {
  const hoyMid = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const futuras = reservaciones
    .filter(esReserva)
    .filter((r) => parseFecha(r.fecha_checkin) >= hoyMid)
    .sort((a, b) => parseFecha(a.fecha_checkin) - parseFecha(b.fecha_checkin));
  return futuras[0] || null;
}

// Suma del neto al propietario de las reservaciones cuyo check-in cae en el mes.
export function ingresosNetoMes(reservaciones, year, month) {
  return reservaciones
    .filter(esReserva)
    .filter((r) => {
      const f = parseFecha(r.fecha_checkin);
      return f.getFullYear() === year && f.getMonth() === month;
    })
    .reduce((suma, r) => suma + (Number(r.neto_propietario) || 0), 0);
}

// Noches ocupadas dentro del mes / días del mes → 0..1
export function ocupacionMes(reservaciones, year, month) {
  const totalDias = diasEnMes(year, month);
  let nochesOcupadas = 0;

  const inicioMes = new Date(year, month, 1);
  const finMes = new Date(year, month, totalDias);

  for (const r of reservaciones.filter(esReserva)) {
    let d = parseFecha(r.fecha_checkin);
    const checkout = parseFecha(r.fecha_checkout);
    // Recorre cada noche de la estancia
    for (; d < checkout; d = new Date(d.getTime() + UN_DIA)) {
      if (d >= inicioMes && d <= finMes) nochesOcupadas += 1;
    }
  }
  return totalDias > 0 ? nochesOcupadas / totalDias : 0;
}

// Promedio de ocupación de los N meses completos anteriores al actual.
export function promedioOcupacion(reservaciones, hoy = new Date(), meses = 3) {
  const valores = [];
  for (let i = 1; i <= meses; i++) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
    valores.push(ocupacionMes(reservaciones, d.getFullYear(), d.getMonth()));
  }
  if (valores.length === 0) return 0;
  return valores.reduce((a, b) => a + b, 0) / valores.length;
}

// Resumen por mes para el reporte de ingresos (últimos `meses`, más reciente primero).
export function ingresosPorMes(reservaciones, hoy = new Date(), meses = 6) {
  const filas = [];
  for (let i = 0; i < meses; i++) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth();

    const delMes = reservaciones.filter(esReserva).filter((r) => {
      const f = parseFecha(r.fecha_checkin);
      return f.getFullYear() === year && f.getMonth() === month;
    });

    const bruto = delMes.reduce((s, r) => s + (Number(r.tarifa_bruta) || 0), 0);
    const comision = delMes.reduce((s, r) => s + (Number(r.comision_empresa) || 0), 0);
    const neto = delMes.reduce((s, r) => s + (Number(r.neto_propietario) || 0), 0);

    filas.push({
      year,
      month,
      numReservas: delMes.length,
      bruto,
      comision,
      neto,
    });
  }
  return filas;
}

// Variación porcentual entre dos valores (para "vs mes anterior")
export function variacionPct(actual, anterior) {
  if (!anterior) return null;
  return ((actual - anterior) / anterior) * 100;
}

// Construye la rejilla del calendario de un mes: semanas de 7 días.
// Cada celda: { dia: Date|null, enMes, estado: 'ocupado'|'bloqueado'|'disponible'|'pasado', reserva }
export function rejillaCalendario(reservaciones, year, month, hoy = new Date()) {
  const primerDia = new Date(year, month, 1);
  const total = diasEnMes(year, month);
  // 0 = domingo. La semana del calendario empieza en lunes.
  const offset = (primerDia.getDay() + 6) % 7;
  const hoyMid = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

  const celdas = [];
  for (let i = 0; i < offset; i++) celdas.push({ dia: null });

  for (let n = 1; n <= total; n++) {
    const dia = new Date(year, month, n);
    const reserva = reservaciones
      .filter(esReserva)
      .find((r) => reservaCubreNoche(r, dia));
    const bloqueo = reservaciones
      .filter(esBloqueo)
      .find((r) => reservaCubreNoche(r, dia));

    let estado = 'disponible';
    if (reserva) estado = 'ocupado';
    else if (bloqueo) estado = 'bloqueado';

    celdas.push({
      dia,
      numero: n,
      enMes: true,
      esHoy: dia.getTime() === hoyMid.getTime(),
      estado,
      reserva: reserva || bloqueo || null,
    });
  }

  // Completa la última semana
  while (celdas.length % 7 !== 0) celdas.push({ dia: null });

  const semanas = [];
  for (let i = 0; i < celdas.length; i += 7) {
    semanas.push(celdas.slice(i, i + 7));
  }
  return semanas;
}
