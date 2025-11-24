/**
 * Savings Goals API - CRUD operations for goals and goal transactions
 */

import { supabase } from '@/lib/supabaseClient';
import type { 
  SavingsGoal, 
  SavingsGoalInsert, 
  SavingsGoalUpdate,
  SavingsTransaction,
  SavingsTransactionInsert 
} from '../types';

/**
 * Get all savings goals for the authenticated user
 */
export async function getSavingsGoals(userId: string) {
  const { data, error } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('user_id', userId)
    .order('priority', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as SavingsGoal[];
}

/**
 * Get active (incomplete) savings goals
 */
export async function getActiveSavingsGoals(userId: string) {
  const { data, error } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('user_id', userId)
    .eq('completed', false)
    .order('priority', { ascending: true })
    .order('due_date', { ascending: true });

  if (error) throw error;
  return data as SavingsGoal[];
}

/**
 * Get completed savings goals
 */
export async function getCompletedSavingsGoals(userId: string) {
  const { data, error } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('user_id', userId)
    .eq('completed', true)
    .order('completed_at', { ascending: false });

  if (error) throw error;
  return data as SavingsGoal[];
}

/**
 * Get a single savings goal with its transactions
 */
export async function getSavingsGoalWithTransactions(goalId: string) {
  const [goal, transactions] = await Promise.all([
    supabase
      .from('savings_goals')
      .select('*')
      .eq('id', goalId)
      .single(),
    supabase
      .from('savings_transactions')
      .select(`
        *,
        account:accounts(name, type)
      `)
      .eq('goal_id', goalId)
      .order('date', { ascending: false })
  ]);

  if (goal.error) throw goal.error;
  if (transactions.error) throw transactions.error;

  return {
    ...goal.data,
    transactions: transactions.data,
  };
}

/**
 * Create a new savings goal
 */
export async function createSavingsGoal(userId: string, input: Omit<SavingsGoalInsert, 'user_id'>) {
  const { data, error } = await supabase
    .from('savings_goals')
    .insert({
      user_id: userId,
      ...input,
    })
    .select()
    .single();

  if (error) throw error;
  return data as SavingsGoal;
}

/**
 * Update an existing savings goal
 */
export async function updateSavingsGoal(goalId: string, updates: SavingsGoalUpdate) {
  const { data, error } = await supabase
    .from('savings_goals')
    .update(updates)
    .eq('id', goalId)
    .select()
    .single();

  if (error) throw error;
  return data as SavingsGoal;
}

/**
 * Delete a savings goal
 */
export async function deleteSavingsGoal(goalId: string) {
  const { error } = await supabase
    .from('savings_goals')
    .delete()
    .eq('id', goalId);

  if (error) throw error;
}

/**
 * Add funds to a savings goal
 */
export async function addFundsToGoal(
  userId: string,
  goalId: string,
  accountId: string,
  amount: number,
  note?: string
) {
  const input: Omit<SavingsTransactionInsert, 'user_id'> = {
    goal_id: goalId,
    account_id: accountId,
    amount,
    date: new Date().toISOString().split('T')[0],
    note,
  };

  const { data, error } = await supabase
    .from('savings_transactions')
    .insert({
      user_id: userId,
      ...input,
    })
    .select(`
      *,
      account:accounts(name, type),
      goal:savings_goals(name, target, accumulated)
    `)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get all transactions for a savings goal
 */
export async function getGoalTransactions(goalId: string) {
  const { data, error } = await supabase
    .from('savings_transactions')
    .select(`
      *,
      account:accounts(name, type)
    `)
    .eq('goal_id', goalId)
    .order('date', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Delete a savings transaction
 */
export async function deleteSavingsTransaction(transactionId: string) {
  const { error } = await supabase
    .from('savings_transactions')
    .delete()
    .eq('id', transactionId);

  if (error) throw error;
}

/**
 * Get savings summary
 */
export async function getSavingsSummary(userId: string) {
  const goals = await getSavingsGoals(userId);

  return goals.reduce(
    (acc, goal) => {
      acc.totalTarget += goal.target;
      acc.totalAccumulated += goal.accumulated;
      if (goal.completed) acc.completedCount++;
      else acc.activeCount++;
      return acc;
    },
    {
      totalTarget: 0,
      totalAccumulated: 0,
      activeCount: 0,
      completedCount: 0,
      totalGoals: goals.length,
      percentageComplete: 0,
    }
  );
}
