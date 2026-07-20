import { supabase } from '@/lib/supabaseClient';
import type { TransactionInsert, TransactionUpdate, TransactionWithDetails } from '../types';

const TX_SELECT = `
  *,
  account:accounts(name, type),
  category:categories(name, icon, type),
  person:persons(name)
`;

export interface TxQueryFilters {
  month: string;        // "all" | "YYYY-MM"
  categoryId: string;   // "all" | uuid
  personId: string;     // "all" | uuid
  searchText: string;
  matchingCategoryIds: string[];
  matchingAccountIds: string[];
}

function monthRange(month: string): { start: string; end: string } {
  const [y, m] = month.split('-').map(Number);
  const start = `${month}-01`;
  const end = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`;
  return { start, end };
}

// Escape ilike wildcards so the search term matches literally, then strip
// characters that would break PostgREST's or() list/tuple syntax.
function sanitizeSearchTerm(term: string): string {
  return term.trim().replace(/[%_]/g, '\\$&').replace(/[,()]/g, ' ');
}

function buildSearchOr(filters: TxQueryFilters): string | null {
  const term = sanitizeSearchTerm(filters.searchText);
  if (!term) return null;
  const parts = [`description.ilike.%${term}%`, `note.ilike.%${term}%`];
  if (filters.matchingCategoryIds.length) parts.push(`category_id.in.(${filters.matchingCategoryIds.join(',')})`);
  if (filters.matchingAccountIds.length) parts.push(`account_id.in.(${filters.matchingAccountIds.join(',')})`);
  return parts.join(',');
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function applyTxFilters(query: any, filters: TxQueryFilters): any {
  let q = query;
  if (filters.month !== 'all') {
    const { start, end } = monthRange(filters.month);
    q = q.gte('date', start).lt('date', end);
  }
  if (filters.categoryId !== 'all') q = q.eq('category_id', filters.categoryId);
  if (filters.personId !== 'all') q = q.eq('person_id', filters.personId);
  const orFilter = buildSearchOr(filters);
  if (orFilter) q = q.or(orFilter);
  return q;
}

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

export async function deleteTransactions(transactionIds: string[]) {
  const { error } = await supabase.from('transactions').delete().in('id', transactionIds);
  if (error) throw error;
}

export async function getTransactionsPage(filters: TxQueryFilters, page: number, pageSize: number) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const query = applyTxFilters(
    supabase.from('transactions').select(TX_SELECT, { count: 'exact' }),
    filters,
  );
  const { data, error, count } = await query
    .order('is_recurring', { ascending: false })
    .order('date', { ascending: false })
    .range(from, to);
  if (error) throw error;
  return { rows: data ?? [], total: count ?? 0 };
}

// Sum of matching transactions regardless of status — mirrors the totals shown
// in the header, which have never distinguished pending from completed.
export async function getTransactionsStats(filters: TxQueryFilters) {
  const query = applyTxFilters(supabase.from('transactions').select('type, amount'), filters);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).reduce(
    (acc: { totalIncome: number; totalExpenses: number }, t: { type: string; amount: number }) => {
      if (t.type === 'income') acc.totalIncome += t.amount;
      else acc.totalExpenses += t.amount;
      return acc;
    },
    { totalIncome: 0, totalExpenses: 0 },
  );
}

// Unbounded on purpose: export is an explicit, infrequent user action, unlike
// the page/stats queries above which run on every filter change.
export async function getTransactionsForExport(filters: TxQueryFilters): Promise<TransactionWithDetails[]> {
  const query = applyTxFilters(supabase.from('transactions').select(TX_SELECT), filters);
  const { data, error } = await query.order('date', { ascending: false });
  if (error) throw error;
  return (data ?? []) as TransactionWithDetails[];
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
