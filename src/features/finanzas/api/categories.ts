import { supabase } from '@/lib/supabaseClient';
import type { Category, CategoryInsert, CategoryUpdate, CategoryType } from '../types';

// RLS policy "household members view categories" already handles:
// household_id IS NULL (system) OR household_id = active_household_id()
export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name');
  if (error) throw error;
  return data as Category[];
}

export async function getCategoriesByType(type: CategoryType) {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .or(`type.eq.${type},type.eq.both`)
    .order('name');
  if (error) throw error;
  return data as Category[];
}

export async function getSystemCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_system', true)
    .order('name');
  if (error) throw error;
  return data as Category[];
}

export async function getUserCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_system', false)
    .order('name');
  if (error) throw error;
  return data as Category[];
}

export async function createCategory(
  householdId: string,
  input: Omit<CategoryInsert, 'user_id' | 'household_id' | 'is_system'>,
) {
  const { data, error } = await supabase
    .from('categories')
    .insert({ household_id: householdId, is_system: false, ...input })
    .select()
    .single();
  if (error) throw error;
  return data as Category;
}

export async function updateCategory(categoryId: string, updates: CategoryUpdate) {
  const { data, error } = await supabase
    .from('categories')
    .update(updates)
    .eq('id', categoryId)
    .eq('is_system', false)
    .select()
    .single();
  if (error) throw error;
  return data as Category;
}

export async function deleteCategory(categoryId: string) {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', categoryId)
    .eq('is_system', false);
  if (error) throw error;
}
