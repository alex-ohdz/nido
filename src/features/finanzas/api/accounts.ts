import { supabase } from '@/lib/supabaseClient';
import type { Account, AccountInsert, AccountUpdate } from '../types';

export async function getAccounts() {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Account[];
}

export async function getAccountById(accountId: string) {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('id', accountId)
    .single();
  if (error) throw error;
  return data as Account;
}

export async function getActiveAccounts() {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('status', 'active')
    .order('name');
  if (error) throw error;
  return data as Account[];
}

export async function createAccount(householdId: string, input: Omit<AccountInsert, 'user_id' | 'household_id'>) {
  const { data, error } = await supabase
    .from('accounts')
    .insert({ household_id: householdId, ...input })
    .select()
    .single();
  if (error) throw error;
  return data as Account;
}

export async function updateAccount(accountId: string, updates: AccountUpdate) {
  const { data, error } = await supabase
    .from('accounts')
    .update(updates)
    .eq('id', accountId)
    .select()
    .single();
  if (error) throw error;
  return data as Account;
}

export async function deleteAccount(accountId: string) {
  const { error } = await supabase.from('accounts').delete().eq('id', accountId);
  if (error) throw error;
}

export async function recalculateAccountBalance(accountId: string): Promise<number> {
  const { data, error } = await supabase.rpc('recalculate_account_balance', {
    account_uuid: accountId,
  });
  if (error) throw error;
  return data as number;
}
