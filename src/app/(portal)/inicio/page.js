import { crearClienteServidor } from '@/lib/supabase/server';
import {
  estadoActual,
  proximoCheckin,
  ingresosNetoMes,
  ocupacionMes,
  promedioOcupacion,
  variacionPct,
} from '@/lib/datos';
import {
  formatFechaLarga,
  formatMonedaCorta,
  formatMoneda,
  nombreMesAnioCap,
} from '@/lib/formato';

export const dynamic = 'force-dynamic';

export default async function InicioPage({ searchParams }) {
  const supabase = crearClienteServidor();

  const { data: propiedades } = await supabase
    .from('propiedades')
    .select('id, nombre, zona')
    .order('created_at', { ascending: true });

  const lista = propiedades || [];
  if (lista.length === 0) return null; // el layout muestra el estado vacío

  const activa =
    lista.find((p) => p.id === searchParams?.prop) || lista[0];

  const { data: reservacionesRaw } = await supabase
    .from('reservaciones')
    .select('*')
    .eq('propiedad_id', activa.id);

  const reservaciones = reservacionesRaw || [];
  const hoy = new Date();
  const year = hoy.getFullYear();
  const month = hoy.getMonth();

  const estado = estadoActual(reservaciones, hoy);
  const proxima = proximoCheckin(reservaciones, hoy);

  const ingresoMes = ingresosNetoMes(reservaciones, year, month);
  const mesAnt = new Date(year, month - 1, 1);
  const ingresoMesAnt = ingresosNetoMes(reservaciones, mesAnt.getFullYear(), mesAnt.getMonth());
  const varIngreso = variacionPct(ingresoMes, ingresoMesAnt);

  const ocupActual = ocupacionMes(reservaciones, year, month);
  const ocupProm = promedioOcupacion(reservaciones, hoy, 3);

  return (
    <div className="space-y-4 aparecer">
      <p className="text-marino/70 text-base">
        Esto es lo que está pasando en <span className="font-semibold text-marino">{activa.nombre}</span>.
      </p>

      {/* Estado actual */}
      <CardEstado estado={estado} />

      {/* Próxima llegada */}
      <CardProximaLlegada proxima={proxima} />

      {/* Ingresos del mes */}
      <CardIngresos
        ingresoMes={ingresoMes}
        varIngreso={varIngreso}
        etiquetaMes={nombreMesAnioCap(year, month)}
      />

      {/* Ocupación */}
      <CardOcupacion actual={ocupActual} promedio={ocupProm} />
    </div>
  );
}

function CardEstado({ estado }) {
  if (estado.ocupada) {
    return (
      <section className="rounded-xl2 bg-marino text-white p-5 shadow-sm">
        <div className="flex items-center gap-2 text-turquesa-claro font-semibold">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-turquesa-claro" />
          Su departamento está ocupado
        </div>
        <p className="mt-2 text-xl font-bold leading-snug">
          Con huéspedes hasta el {formatFechaLarga(estado.hasta)}
        </p>
        <p className="mt-1 text-marino-suave/70 text-base">
          Ese día se hace el check-out.
        </p>
      </section>
    );
  }
  return (
    <section className="rounded-xl2 bg-white border border-turquesa/30 p-5 shadow-sm">
      <div className="flex items-center gap-2 text-turquesa font-semibold">
        <span className="inline-block w-2.5 h-2.5 rounded-full bg-turquesa" />
        Su departamento está disponible
      </div>
      <p className="mt-2 text-xl font-bold leading-snug text-marino">
        Libre desde el {formatFechaLarga(estado.desde)}
      </p>
      <p className="mt-1 text-marino/60 text-base">
        Listo para recibir a los próximos huéspedes.
      </p>
    </section>
  );
}

function CardProximaLlegada({ proxima }) {
  return (
    <section className="rounded-xl2 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-marino/60">Próxima llegada</h2>
      {proxima ? (
        <>
          <p className="mt-1 text-xl font-bold text-marino leading-snug">
            {formatFechaLarga(proxima.fecha_checkin)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pildora icono="👥" texto={`${proxima.num_huespedes ?? '—'} huéspedes`} />
            <Pildora icono="🌙" texto={`${proxima.noches} ${proxima.noches === 1 ? 'noche' : 'noches'}`} />
          </div>
        </>
      ) : (
        <p className="mt-1 text-marino/60 text-lg">
          No hay próximas llegadas registradas.
        </p>
      )}
    </section>
  );
}

function CardIngresos({ ingresoMes, varIngreso, etiquetaMes }) {
  return (
    <section className="rounded-xl2 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-marino/60">
        Sus ingresos este mes
      </h2>
      <p className="text-sm text-marino/50">{etiquetaMes} · lo que usted recibe</p>
      <p className="mt-1 text-3xl font-extrabold text-marino">
        {formatMonedaCorta(ingresoMes)}
      </p>
      <ComparativoVs variacion={varIngreso} sufijo="que el mes pasado" />
    </section>
  );
}

function CardOcupacion({ actual, promedio }) {
  const pct = Math.round(actual * 100);
  const promPct = Math.round(promedio * 100);
  const diferencia = pct - promPct;
  return (
    <section className="rounded-xl2 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-marino/60">
        Ocupación de este mes
      </h2>
      <div className="mt-2 flex items-end gap-3">
        <p className="text-3xl font-extrabold text-marino">{pct}%</p>
        <p className="text-marino/50 text-base mb-1">de los días reservados</p>
      </div>

      {/* Barra visual */}
      <div className="mt-3 h-3 w-full rounded-full bg-marino-suave overflow-hidden">
        <div
          className="h-full bg-turquesa rounded-full"
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>

      <p className="mt-3 text-base text-marino/70">
        {diferencia === 0 ? (
          <>Igual que el promedio de los últimos 3 meses ({promPct}%).</>
        ) : diferencia > 0 ? (
          <><span className="font-semibold text-turquesa">{diferencia} puntos más</span> que el promedio de los últimos 3 meses ({promPct}%).</>
        ) : (
          <><span className="font-semibold text-marino">{Math.abs(diferencia)} puntos menos</span> que el promedio de los últimos 3 meses ({promPct}%).</>
        )}
      </p>
    </section>
  );
}

function Pildora({ icono, texto }) {
  return (
    <span className="inline-flex items-center gap-1.5 bg-marino-suave text-marino rounded-full px-3 py-1.5 text-base font-semibold">
      <span>{icono}</span>
      {texto}
    </span>
  );
}

function ComparativoVs({ variacion, sufijo }) {
  if (variacion === null || variacion === undefined) {
    return (
      <p className="mt-2 text-base text-marino/50">Sin datos del mes anterior para comparar.</p>
    );
  }
  const sube = variacion >= 0;
  const valor = Math.abs(Math.round(variacion));
  return (
    <p className="mt-2 text-base flex items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 font-semibold ${
          sube ? 'text-turquesa' : 'text-red-500'
        }`}
      >
        {sube ? '▲' : '▼'} {valor}%
      </span>
      <span className="text-marino/60">{sufijo}</span>
    </p>
  );
}
