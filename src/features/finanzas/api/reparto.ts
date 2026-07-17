import { supabase } from '@/lib/supabaseClient';
import type { RepartoRatio } from '../types';

export async function getRepartoRatios() {
  const { data, error } = await supabase
    .from('reparto_ratios')
    .select('*');
  if (error) throw error;
  return data as RepartoRatio[];
}

export async function saveRepartoRatio(householdId: string, personId: string, ratio: number) {
  const { data, error } = await supabase
    .from('reparto_ratios')
    .upsert(
      { household_id: householdId, person_id: personId, ratio, updated_at: new Date().toISOString() },
      { onConflict: 'household_id,person_id' },
    )
    .select()
    .single();
  if (error) throw error;
  return data as RepartoRatio;
}
