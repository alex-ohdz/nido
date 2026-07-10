import { supabase } from '@/lib/supabaseClient';
import type { Transaction, TransactionInsert, TransactionUpdate } from '../types';

const TX_SELECT = `
  *,
  account:accounts(name, type),
  category:categories(name, icon, type),
  person:persons(name)
`;

export async function getTransactions(limit?: number) {
  let query = supabase
    .from('transactions')
    .select(TX_SELECT)
    .order('date', { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getTransactionsByDateRange(startDate: string, endDate: string) {
  const { data, error } = await supabase
    .from('transactions')
    .select(TX_SELECT)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getTransactionsByAccount(accountId: string) {
  const { data, error } = await supabase
    .from('transactions')
    .select(TX_SELECT)
    .eq('account_id', accountId)
    .order('date', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getTransactionsByCategory(categoryId: string) {
  const { data, error } = await supabase
    .from('transactions')
    .select(TX_SELECT)
    .eq('category_id', categoryId)
    .order('date', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getPendingTransactions() {
  const { data, error } = await supabase
    .from('transactions')
    .select(TX_SELECT)
    .eq('status', 'pending')
    .order('date', { ascending: false });
  if (error) throw error;
  return data;
}

export async function createTransaction(
  householdId: string,
  input: Omit<TransactionInsert, 'user_id' | 'household_id'>,
) {
  const { data, error } = await supabase
    .from('transactions')
    .insert({ household_id: householdId, ...input })
    .select(TX_SELECT)
    .single();
  if (error) throw error;
  return data;
}

export async function updateTransaction(transactionId: string, updates: TransactionUpdate) {
  const { data, error } = await supabase
    .from('transactions')
    .update(updates)
    .eq('id', transactionId)
    .select(TX_SELECT)
    .single();
  if (error) throw error;
  return data;
}

export async function completeTransaction(transactionId: string) {
  return updateTransaction(transactionId, { status: 'completed' });
}

export async function deleteTransaction(transactionId: string) {
  const { error } = await supabase.from('transactions').delete().eq('id', transactionId);
  if (error) throw error;
}

export async function getMonthSummary(month: string) {
  const [y, m] = month.split('-').map(Number);
  const startDate = `${month}-01`;
  const lastDay   = new Date(y, m, 0).getDate();
  const endDate   = `${month}-${String(lastDay).padStart(2, '0')}`;

  const { data, error } = await supabase
    .from('transactions')
    .select('type, amount')
    .eq('status', 'completed')
    .gte('date', startDate)
    .lte('date', endDate);
  if (error) throw error;

  const summary = data.reduce(
    (acc, t) => {
      if (t.type === 'income') acc.income  += t.amount;
      else                     acc.expense += t.amount;
      return acc;
    },
    { income: 0, expense: 0 },
  );
  return { ...summary, balance: summary.income - summary.expense };
}

export async function getYearlySummary(year: number) {
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  return Promise.all(
    months.map(async (monthName, index) => {
      const key     = `${year}-${String(index + 1).padStart(2, '0')}`;
      const summary = await getMonthSummary(key);
      return { month: monthName, income: summary.income, expense: summary.expense };
    }),
  );
}
