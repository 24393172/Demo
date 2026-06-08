import { crearClienteServidor } from '@/lib/supabase/server';
import Calendario from '@/components/Calendario';

export const dynamic = 'force-dynamic';

export default async function CalendarioPage({ searchParams }) {
  const supabase = crearClienteServidor();

  const { data: propiedades } = await supabase
    .from('propiedades')
    .select('id, nombre')
    .order('created_at', { ascending: true });

  const lista = propiedades || [];
  if (lista.length === 0) return null;

  const activa = lista.find((p) => p.id === searchParams?.prop) || lista[0];

  const { data: reservaciones } = await supabase
    .from('reservaciones')
    .select('id, plataforma, huesped_inicial, fecha_checkin, fecha_checkout, noches, tarifa_bruta, estado, estado_pago')
    .eq('propiedad_id', activa.id);

  return (
    <div className="aparecer">
      <h1 className="text-xl font-bold text-marino mb-1">Calendario</h1>
      <p className="text-marino/60 text-base mb-4">
        Toque un día ocupado para ver los detalles de la reservación.
      </p>
      <Calendario reservaciones={reservaciones || []} />
    </div>
  );
}
