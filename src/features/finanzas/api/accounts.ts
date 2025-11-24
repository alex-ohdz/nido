/**
 * Accounts API - CRUD operations for accounts table
 */

import { supabase } from '@/lib/supabaseClient';
import type { Account, AccountInsert, AccountUpdate } from '../types';

/**
 * Get all accounts for the authenticated user
 */
export async function getAccounts(userId: string) {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Account[];
}

/**
 * Get a single account by ID
 */
export async function getAccountById(accountId: string) {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('id', accountId)
    .single();

  if (error) throw error;
  return data as Account;
}

/**
 * Get active accounts only
 */
export async function getActiveAccounts(userId: string) {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('name');

  if (error) throw error;
  return data as Account[];
}

/**
 * Create a new account
 */
export async function createAccount(userId: string, input: Omit<AccountInsert, 'user_id'>) {
  const { data, error } = await supabase
    .from('accounts')
    .insert({
      user_id: userId,
      ...input,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Account;
}

/**
 * Update an existing account
 */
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

/**
 * Delete an account (soft delete by setting status to inactive)
 */
export async function deactivateAccount(accountId: string) {
  const { data, error } = await supabase
    .from('accounts')
    .update({ status: 'inactive' })
    .eq('id', accountId)
    .select()
    .single();

  if (error) throw error;
  return data as Account;
}

/**
 * Hard delete an account (use with caution)
 */
export async function deleteAccount(accountId: string) {
  const { error } = await supabase
    .from('accounts')
    .delete()
    .eq('id', accountId);

  if (error) throw error;
}

/**
 * Get total balance across all active accounts
 */
export async function getTotalBalance(userId: string): Promise<number> {
  const accounts = await getActiveAccounts(userId);
  return accounts.reduce((total, account) => total + account.current_balance, 0);
}

/**
 * Recalculate account balance using database function
 */
export async function recalculateAccountBalance(accountId: string): Promise<number> {
  const { data, error } = await supabase.rpc('recalculate_account_balance', {
    account_uuid: accountId,
  });

  if (error) throw error;
  return data as number;
}
