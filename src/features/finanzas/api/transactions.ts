/**
 * Transactions API - CRUD operations for transactions table
 */

import { supabase } from '@/lib/supabaseClient';
import type { Transaction, TransactionInsert, TransactionUpdate } from '../types';

/**
 * Get all transactions for the authenticated user
 */
export async function getTransactions(userId: string, limit?: number) {
  let query = supabase
    .from('transactions')
    .select(`
      *,
      account:accounts(name, type),
      category:categories(name, icon, type),
      person:persons(name)
    `)
    .eq('user_id', userId)
    .order('date', { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

/**
 * Get transactions by date range
 */
export async function getTransactionsByDateRange(
  userId: string,
  startDate: string,
  endDate: string
) {
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      account:accounts(name, type),
      category:categories(name, icon, type),
      person:persons(name)
    `)
    .eq('user_id', userId)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Get transactions by account
 */
export async function getTransactionsByAccount(userId: string, accountId: string) {
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      account:accounts(name, type),
      category:categories(name, icon, type),
      person:persons(name)
    `)
    .eq('user_id', userId)
    .eq('account_id', accountId)
    .order('date', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Get transactions by category
 */
export async function getTransactionsByCategory(userId: string, categoryId: string) {
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      account:accounts(name, type),
      category:categories(name, icon, type),
      person:persons(name)
    `)
    .eq('user_id', userId)
    .eq('category_id', categoryId)
    .order('date', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Get pending transactions
 */
export async function getPendingTransactions(userId: string) {
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      account:accounts(name, type),
      category:categories(name, icon, type),
      person:persons(name)
    `)
    .eq('user_id', userId)
    .eq('status', 'pending')
    .order('date', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Create a new transaction
 */
export async function createTransaction(userId: string, input: Omit<TransactionInsert, 'user_id'>) {
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: userId,
      ...input,
    })
    .select(`
      *,
      account:accounts(name, type),
      category:categories(name, icon, type),
      person:persons(name)
    `)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update an existing transaction
 */
export async function updateTransaction(transactionId: string, updates: TransactionUpdate) {
  const { data, error } = await supabase
    .from('transactions')
    .update(updates)
    .eq('id', transactionId)
    .select(`
      *,
      account:accounts(name, type),
      category:categories(name, icon, type),
      person:persons(name)
    `)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Mark transaction as completed
 */
export async function completeTransaction(transactionId: string) {
  return updateTransaction(transactionId, { status: 'completed' });
}

/**
 * Delete a transaction
 */
export async function deleteTransaction(transactionId: string) {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', transactionId);

  if (error) throw error;
}

/**
 * Get income/expense summary for current month
 */
export async function getMonthSummary(userId: string, month: string) {
  const [y, m] = month.split('-').map(Number);
  const startDate = `${month}-01`;
  const lastDay = new Date(y, m, 0).getDate();
  const endDate = `${month}-${String(lastDay).padStart(2, '0')}`;

  const { data, error } = await supabase
    .from('transactions')
    .select('type, amount')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .gte('date', startDate)
    .lte('date', endDate);

  if (error) throw error;

  const summary = data.reduce(
    (acc, t) => {
      if (t.type === 'income') {
        acc.income += t.amount;
      } else {
        acc.expense += t.amount;
      }
      return acc;
    },
    { income: 0, expense: 0 }
  );

  return {
    ...summary,
    balance: summary.income - summary.expense,
  };
}

export async function getYearlySummary(userId: string, year: number) {
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  
  const yearlyData = await Promise.all(
    months.map(async (monthName, index) => {
      const monthNumber = String(index + 1).padStart(2, '0');
      const monthKey = `${year}-${monthNumber}`;
      const summary = await getMonthSummary(userId, monthKey);
      
      return {
        month: monthName,
        income: summary.income,
        expense: summary.expense,
      };
    })
  );
  
  return yearlyData;
}
