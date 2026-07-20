import { supabase } from '@/lib/supabaseClient';
import type {
  SavingsGoal,
  SavingsGoalInsert,
  SavingsGoalUpdate,
  SavingsTransactionInsert,
} from '../types';

export async function getSavingsGoals() {
  const { data, error } = await supabase
    .from('savings_goals')
    .select('*')
    .order('priority',   { ascending: true  })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as SavingsGoal[];
}

export async function getOrCreatePersonLibreGoal(householdId: string, personId: string, personName: string) {
  const { data: existing, error: findError } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('person_id', personId)
    .maybeSingle();
  if (findError) throw findError;
  if (existing) return existing as SavingsGoal;

  return createSavingsGoal(householdId, {
    name: `Libre — ${personName}`,
    description: null,
    target: null,
    due_date: null,
    priority: 'medium',
    es_familiar: false,
    person_id: personId,
  });
}

export async function getSavingsGoalWithTransactions(goalId: string) {
  const [goal, transactions] = await Promise.all([
    supabase.from('savings_goals').select('*').eq('id', goalId).single(),
    supabase
      .from('savings_transactions')
      .select('*, account:accounts(name, type)')
      .eq('goal_id', goalId)
      .order('date', { ascending: false }),
  ]);
  if (goal.error)         throw goal.error;
  if (transactions.error) throw transactions.error;
  return { ...goal.data, transactions: transactions.data };
}

export async function createSavingsGoal(
  householdId: string,
  input: Omit<SavingsGoalInsert, 'user_id' | 'household_id'>,
) {
  const { data, error } = await supabase
    .from('savings_goals')
    .insert({ household_id: householdId, ...input })
    .select()
    .single();
  if (error) throw error;
  return data as SavingsGoal;
}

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

export async function deleteSavingsGoal(goalId: string) {
  const { error } = await supabase.from('savings_goals').delete().eq('id', goalId);
  if (error) throw error;
}

export async function addFundsToGoal(
  householdId: string,
  goalId:      string,
  accountId:   string,
  amount:      number,
  note?:       string,
) {
  const input: Omit<SavingsTransactionInsert, 'user_id' | 'household_id'> = {
    goal_id:    goalId,
    account_id: accountId,
    amount,
    date: new Date().toISOString().split('T')[0],
    note,
  };
  const { data, error } = await supabase
    .from('savings_transactions')
    .insert({ household_id: householdId, ...input })
    .select('*, account:accounts(name, type), goal:savings_goals(name, target, accumulated)')
    .single();
  if (error) throw error;
  return data;
}

export async function getGoalTransactions(goalId: string) {
  const { data, error } = await supabase
    .from('savings_transactions')
    .select('*, account:accounts(name, type)')
    .eq('goal_id', goalId)
    .order('date', { ascending: false });
  if (error) throw error;
  return data;
}

export async function deleteSavingsTransaction(transactionId: string) {
  const { error } = await supabase
    .from('savings_transactions')
    .delete()
    .eq('id', transactionId);
  if (error) throw error;
}

export async function getSavingsSummary() {
  const goals = await getSavingsGoals();
  return goals.reduce(
    (acc, goal) => {
      acc.totalTarget      += goal.target ?? 0;
      acc.totalAccumulated += goal.accumulated;
      if (goal.completed) acc.completedCount++;
      else                acc.activeCount++;
      return acc;
    },
    { totalTarget: 0, totalAccumulated: 0, activeCount: 0, completedCount: 0, totalGoals: goals.length, percentageComplete: 0 },
  );
}
