import { supabase } from '@/lib/supabaseClient';
import type { Budget, BudgetInsert, BudgetUpdate } from '../types';

const BUD_SELECT = `*, category:categories(name, icon)`;

export async function getBudgets() {
  const { data, error } = await supabase
    .from('budgets')
    .select(BUD_SELECT)
    .order('month', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getBudgetsByMonth(month: string) {
  const { data, error } = await supabase
    .from('budgets')
    .select(BUD_SELECT)
    .eq('month', month)
    .order('monthly_limit', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getBudgetByCategoryAndMonth(categoryId: string, month: string) {
  const { data, error } = await supabase
    .from('budgets')
    .select(BUD_SELECT)
    .eq('category_id', categoryId)
    .eq('month', month)
    .single();
  if (error) throw error;
  return data;
}

export async function getExceededBudgets(month: string) {
  const { data, error } = await supabase
    .from('budgets')
    .select(BUD_SELECT)
    .eq('month', month)
    .eq('status', 'exceeded')
    .order('spent', { ascending: false });
  if (error) throw error;
  return data;
}

export async function createBudget(
  householdId: string,
  input: Omit<BudgetInsert, 'user_id' | 'household_id'>,
) {
  const { data, error } = await supabase
    .from('budgets')
    .insert({ household_id: householdId, ...input })
    .select(BUD_SELECT)
    .single();
  if (error) throw error;
  return data;
}

export async function updateBudget(budgetId: string, updates: BudgetUpdate) {
  const { data, error } = await supabase
    .from('budgets')
    .update(updates)
    .eq('id', budgetId)
    .select(BUD_SELECT)
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBudget(budgetId: string) {
  const { error } = await supabase.from('budgets').delete().eq('id', budgetId);
  if (error) throw error;
}

export async function getMonthBudgetSummary(month: string) {
  const budgets = await getBudgetsByMonth(month);
  const summary = (budgets ?? []).reduce(
    (acc, b) => {
      acc.totalLimit     += b.monthly_limit;
      acc.totalSpent     += b.spent;
      acc.totalRemaining += b.monthly_limit - b.spent;
      if (b.status === 'exceeded') acc.exceededCount++;
      if (b.status === 'warning')  acc.warningCount++;
      return acc;
    },
    { totalLimit: 0, totalSpent: 0, totalRemaining: 0, exceededCount: 0, warningCount: 0 },
  );
  return {
    ...summary,
    budgetCount:      (budgets ?? []).length,
    percentageSpent:  summary.totalLimit > 0
      ? (summary.totalSpent / summary.totalLimit) * 100
      : 0,
  };
}
