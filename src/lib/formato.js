// Utilidades de formato para México: pesos, fechas largas en español, horas.
// Funciones puras — se pueden usar tanto en el servidor como en el navegador.

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

// "$12,345.00" en pesos mexicanos
export function formatMoneda(n) {
  const valor = Number(n) || 0;
  return valor.toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Pesos sin centavos, para títulos grandes: "$12,345"
export function formatMonedaCorta(n) {
  const valor = Number(n) || 0;
  return valor.toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

// Convierte 'YYYY-MM-DD' a un Date local (sin saltos de zona horaria)
export function parseFecha(s) {
  if (!s) return null;
  if (s instanceof Date) return s;
  const [y, m, d] = String(s).split('T')[0].split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

// "lunes 2 de junio de 2026"
export function formatFechaLarga(fecha) {
  const d = parseFecha(fecha);
  if (!d) return '';
  const texto = d.toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  // Intl agrega coma tras el día de la semana: la quitamos.
  return texto.replace(',', '');
}

// "2 de junio de 2026"
export function formatFechaMedia(fecha) {
  const d = parseFecha(fecha);
  if (!d) return '';
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

// "2 jun"
export function formatFechaCorta(fecha) {
  const d = parseFecha(fecha);
  if (!d) return '';
  return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
}

// "junio 2026"
export function nombreMesAnio(year, month) {
  return `${MESES[month]} ${year}`;
}

// "Junio 2026" (capitalizado)
export function nombreMesAnioCap(year, month) {
  const m = MESES[month];
  return `${m.charAt(0).toUpperCase()}${m.slice(1)} ${year}`;
}

// "10:30 a. m." desde 'HH:MM:SS' o 'HH:MM'
export function formatHora(hora) {
  if (!hora) return '';
  const [h, m] = String(hora).split(':').map(Number);
  const d = new Date(2000, 0, 1, h, m || 0);
  return d.toLocaleTimeString('es-MX', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

// Iniciales del huésped respetando la privacidad (solo se guarda la 1ra letra)
export function inicialesHuesped(huesped_inicial) {
  if (!huesped_inicial) return '—';
  return String(huesped_inicial).trim().toUpperCase().slice(0, 1) + '.';
}

// Etiqueta amable de plataforma
export function nombrePlataforma(p) {
  const mapa = {
    airbnb: 'Airbnb',
    booking: 'Booking',
    vrbo: 'VRBO',
    directo: 'Reserva directa',
    bloqueo: 'Bloqueado por el propietario',
  };
  return mapa[p] || p || '—';
}
