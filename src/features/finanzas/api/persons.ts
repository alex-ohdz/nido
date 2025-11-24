/**
 * Persons API - CRUD operations for persons table
 */

import { supabase } from '@/lib/supabaseClient';
import type { Person, PersonInsert, PersonUpdate } from '../types';

/**
 * Get all persons for the authenticated user
 */
export async function getPersons(userId: string) {
  const { data, error } = await supabase
    .from('persons')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('name');

  if (error) throw error;
  return data as Person[];
}

/**
 * Get default person
 */
export async function getDefaultPerson(userId: string) {
  const { data, error } = await supabase
    .from('persons')
    .select('*')
    .eq('user_id', userId)
    .eq('is_default', true)
    .single();

  if (error) throw error;
  return data as Person;
}

/**
 * Create a new person
 */
export async function createPerson(userId: string, input: Omit<PersonInsert, 'user_id'>) {
  const { data, error } = await supabase
    .from('persons')
    .insert({
      user_id: userId,
      ...input,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Person;
}

/**
 * Update a person
 */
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

/**
 * Delete a person
 */
export async function deletePerson(personId: string) {
  const { error } = await supabase
    .from('persons')
    .delete()
    .eq('id', personId);

  if (error) throw error;
}

/**
 * Set a person as default (unsets other defaults)
 */
export async function setDefaultPerson(userId: string, personId: string) {
  // First, unset all defaults
  await supabase
    .from('persons')
    .update({ is_default: false })
    .eq('user_id', userId);

  // Then set the new default
  const { data, error } = await supabase
    .from('persons')
    .update({ is_default: true })
    .eq('id', personId)
    .select()
    .single();

  if (error) throw error;
  return data as Person;
}
