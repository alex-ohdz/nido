/**
 * Budgets API - CRUD operations for budgets table
 */

import { supabase } from '@/lib/supabaseClient';
import type { Budget, BudgetInsert, BudgetUpdate } from '../types';

/**
 * Get all budgets for the authenticated user
 */
export async function getBudgets(userId: string) {
  const { data, error } = await supabase
    .from('budgets')
    .select(`
      *,
      category:categories(name, icon)
    `)
    .eq('user_id', userId)
    .order('month', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Get budgets for specific month
 */
export async function getBudgetsByMonth(userId: string, month: string) {
  const { data, error } = await supabase
    .from('budgets')
    .select(`
      *,
      category:categories(name, icon)
    `)
    .eq('user_id', userId)
    .eq('month', month)
    .order('monthly_limit', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Get budget for specific category and month
 */
export async function getBudgetByCategoryAndMonth(
  userId: string,
  categoryId: string,
  month: string
) {
  const { data, error } = await supabase
    .from('budgets')
    .select(`
      *,
      category:categories(name, icon)
    `)
    .eq('user_id', userId)
    .eq('category_id', categoryId)
    .eq('month', month)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get exceeded budgets for current month
 */
export async function getExceededBudgets(userId: string, month: string) {
  const { data, error } = await supabase
    .from('budgets')
    .select(`
      *,
      category:categories(name, icon)
    `)
    .eq('user_id', userId)
    .eq('month', month)
    .eq('status', 'exceeded')
    .order('spent', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Create a new budget
 */
export async function createBudget(userId: string, input: Omit<BudgetInsert, 'user_id'>) {
  const { data, error } = await supabase
    .from('budgets')
    .insert({
      user_id: userId,
      ...input,
    })
    .select(`
      *,
      category:categories(name, icon)
    `)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update an existing budget
 */
export async function updateBudget(budgetId: string, updates: BudgetUpdate) {
  const { data, error } = await supabase
    .from('budgets')
    .update(updates)
    .eq('id', budgetId)
    .select(`
      *,
      category:categories(name, icon)
    `)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Delete a budget
 */
export async function deleteBudget(budgetId: string) {
  const { error } = await supabase
    .from('budgets')
    .delete()
    .eq('id', budgetId);

  if (error) throw error;
}

/**
 * Get budget summary for current month
 */
export async function getMonthBudgetSummary(userId: string, month: string) {
  const budgets = await getBudgetsByMonth(userId, month);

  const summary = budgets.reduce(
    (acc, budget) => {
      acc.totalLimit += budget.monthly_limit;
      acc.totalSpent += budget.spent;
      acc.totalRemaining += budget.monthly_limit - budget.spent;

      if (budget.status === 'exceeded') acc.exceededCount++;
      if (budget.status === 'warning') acc.warningCount++;

      return acc;
    },
    {
      totalLimit: 0,
      totalSpent: 0,
      totalRemaining: 0,
      exceededCount: 0,
      warningCount: 0,
    }
  );

  return {
    ...summary,
    budgetCount: budgets.length,
    percentageSpent: summary.totalLimit > 0 
      ? (summary.totalSpent / summary.totalLimit) * 100 
      : 0,
  };
}
