import { supabase } from '@/lib/supabaseClient';
import type { Person, PersonInsert, PersonUpdate } from '../types';

export async function getPersons() {
  const { data, error } = await supabase
    .from('persons')
    .select('*')
    .order('is_default', { ascending: false })
    .order('name');
  if (error) throw error;
  return data as Person[];
}

export async function getDefaultPerson() {
  const { data, error } = await supabase
    .from('persons')
    .select('*')
    .eq('is_default', true)
    .single();
  if (error) throw error;
  return data as Person;
}

export async function createPerson(householdId: string, input: Omit<PersonInsert, 'user_id' | 'household_id'>) {
  const { data, error } = await supabase
    .from('persons')
    .insert({ household_id: householdId, ...input })
    .select()
    .single();
  if (error) throw error;
  return data as Person;
}

export async function updatePerson(personId: string, updates: PersonUpdate) {
  const { data, error } = await supabase
    .from('persons')
    .update(updates)
    .eq('id', personId)
    .select()
    .single();
  if (error) throw error;
  return data as Person;
}

export async function deletePerson(personId: string) {
  const { error } = await supabase.from('persons').delete().eq('id', personId);
  if (error) throw error;
}

export async function setDefaultPerson(personId: string) {
  // RLS scopes both UPDATEs to the current household automatically
  await supabase.from('persons').update({ is_default: false });
  const { data, error } = await supabase
    .from('persons')
    .update({ is_default: true })
    .eq('id', personId)
    .select()
    .single();
  if (error) throw error;
  return data as Person;
}
