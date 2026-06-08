import { crearClienteServidor } from '@/lib/supabase/server';
import { ingresosPorMes } from '@/lib/datos';
import HistorialTabs from '@/components/HistorialTabs';

export const dynamic = 'force-dynamic';

export default async function HistorialPage({ searchParams }) {
  const supabase = crearClienteServidor();

  const { data: propiedades } = await supabase
    .from('propiedades')
    .select('id, nombre')
    .order('created_at', { ascending: true });

  const lista = propiedades || [];
  if (lista.length === 0) return null;

  const activa = lista.find((p) => p.id === searchParams?.prop) || lista[0];

  const [resReserv, resLimp, resInc] = await Promise.all([
    supabase
      .from('reservaciones')
      .select('plataforma, fecha_checkin, fecha_checkout, tarifa_bruta, comision_empresa, neto_propietario, estado')
      .eq('propiedad_id', activa.id),
    supabase
      .from('limpiezas')
      .select('id, fecha, hora_inicio, hora_fin, limpiador_nombre, fotos, notas, latitud, longitud')
      .eq('propiedad_id', activa.id)
      .order('fecha', { ascending: false })
      .order('hora_inicio', { ascending: false })
      .limit(10),
    supabase
      .from('incidencias')
      .select('id, fecha, descripcion, fotos_problema, fotos_resolucion, costo, estado')
      .eq('propiedad_id', activa.id)
      .order('fecha', { ascending: false }),
  ]);

  const filasIngresos = ingresosPorMes(resReserv.data || [], new Date(), 6);

  return (
    <div className="aparecer">
      <h1 className="text-xl font-bold text-marino mb-4">Historial</h1>
      <HistorialTabs
        nombrePropiedad={activa.nombre}
        ingresos={filasIngresos}
        limpiezas={resLimp.data || []}
        incidencias={resInc.data || []}
      />
    </div>
  );
}
