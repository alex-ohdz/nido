/**
 * Categories API - CRUD operations for categories table
 */

import { supabase } from '@/lib/supabaseClient';
import type { Category, CategoryInsert, CategoryUpdate, CategoryType } from '../types';

/**
 * Get all categories (system + user custom)
 */
export async function getCategories(userId: string) {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .or(`user_id.eq.${userId},is_system.eq.true`)
    .order('name');

  if (error) throw error;
  return data as Category[];
}

/**
 * Get categories by type
 */
export async function getCategoriesByType(userId: string, type: CategoryType) {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .or(`user_id.eq.${userId},is_system.eq.true`)
    .or(`type.eq.${type},type.eq.both`)
    .order('name');

  if (error) throw error;
  return data as Category[];
}

/**
 * Get system categories only
 */
export async function getSystemCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_system', true)
    .order('name');

  if (error) throw error;
  return data as Category[];
}

/**
 * Get user custom categories only
 */
export async function getUserCategories(userId: string) {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', userId)
    .eq('is_system', false)
    .order('name');

  if (error) throw error;
  return data as Category[];
}

/**
 * Create a new custom category
 */
export async function createCategory(userId: string, input: Omit<CategoryInsert, 'user_id' | 'is_system'>) {
  const { data, error } = await supabase
    .from('categories')
    .insert({
      user_id: userId,
      is_system: false,
      ...input,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Category;
}

/**
 * Update a custom category (only user's own categories)
 */
export async function updateCategory(categoryId: string, userId: string, updates: CategoryUpdate) {
  const { data, error } = await supabase
    .from('categories')
    .update(updates)
    .eq('id', categoryId)
    .eq('user_id', userId)
    .eq('is_system', false)
    .select()
    .single();

  if (error) throw error;
  return data as Category;
}

/**
 * Delete a custom category (only user's own categories)
 */
export async function deleteCategory(categoryId: string, userId: string) {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', categoryId)
    .eq('user_id', userId)
    .eq('is_system', false);

  if (error) throw error;
}
