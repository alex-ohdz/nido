import { supabase } from '@/lib/supabaseClient';
import type { Json } from '@/types/database';

export interface DistribucionPartidaInput {
  tipo: 'categoria' | 'familiar';
  category_id: string | null;
  goal_id: string | null;
  nombre: string;
  monto: number;
  porcentaje: number;
}

export interface UltimaDistribucion {
  montoTotal: number;
  partidas: DistribucionPartidaInput[];
}

export async function getUltimaDistribucion(householdId: string): Promise<UltimaDistribucion | null> {
  const { data: distribucion, error: distError } = await supabase
    .from('distribuciones')
    .select('id, monto_total')
    .eq('household_id', householdId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (distError) throw distError;
  if (!distribucion) return null;

  const { data: partidas, error: partidasError } = await supabase
    .from('distribucion_partidas')
    .select('tipo, category_id, goal_id, nombre, monto, porcentaje')
    .eq('distribucion_id', distribucion.id);
  if (partidasError) throw partidasError;

  return {
    montoTotal: distribucion.monto_total,
    partidas: (partidas ?? []) as DistribucionPartidaInput[],
  };
}

export async function guardarDistribucion(
  householdId: string,
  montoTotal: number,
  partidas: DistribucionPartidaInput[],
) {
  const { data, error } = await supabase.rpc('guardar_distribucion', {
    p_household_id: householdId,
    p_monto_total: montoTotal,
    p_partidas: partidas as unknown as Json,
  });
  if (error) throw error;
  return data as string;
}
