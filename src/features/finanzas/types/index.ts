/**
 * Finanzas Types - Database & UI Types
 * Extracted from Supabase generated types for type safety
 */

import type { Database } from '@/types/database';

// ============================================================================
// DATABASE ENUMS (extracted from generated database types)
// ============================================================================

export type AccountType = Database['public']['Enums']['account_type'];
export type TransactionType = Database['public']['Enums']['transaction_type'];
export type TransactionStatus = Database['public']['Enums']['transaction_status'];
export type CategoryType = Database['public']['Enums']['category_type'];
export type PriorityLevel = Database['public']['Enums']['priority_level'];
export type BudgetStatus = Database['public']['Enums']['budget_status'];
export type BudgetCycle = Database['public']['Enums']['budget_cycle'];
export type ThemePreference = Database['public']['Enums']['theme_preference'];

// Additional types used in tables
export type AccountStatus = 'active' | 'inactive';

// ============================================================================
// LABEL MAPPERS (for Spanish UI translations)
// ============================================================================

export const TransactionStatusLabels: Record<TransactionStatus, string> = {
  completed: 'Completado',
  pending: 'Pendiente',
};

export const PriorityLabels: Record<PriorityLevel, string> = {
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
};

export const AccountTypeLabels: Record<AccountType, string> = {
  bank: 'Cuenta Bancaria',
  cash: 'Efectivo',
  credit_card: 'Tarjeta de Crédito',
  wallet: 'Wallet Digital',
  savings: 'Ahorro',
};

export const BudgetCycleLabels: Record<BudgetCycle, string> = {
  monthly: 'Mensual',
  weekly: 'Semanal',
  biweekly: 'Quincenal',
};

// ============================================================================
// DATABASE ENTITIES (extracted from generated database types)
// ============================================================================

// Read types (for querying)
export type User = Database['public']['Tables']['users']['Row'];
export type Person = Database['public']['Tables']['persons']['Row'];
export type Account = Database['public']['Tables']['accounts']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type Transaction = Database['public']['Tables']['transactions']['Row'];
export type Budget = Database['public']['Tables']['budgets']['Row'];
export type SavingsGoal = Database['public']['Tables']['savings_goals']['Row'];
export type SavingsTransaction = Database['public']['Tables']['savings_transactions']['Row'];
export type RepartoRatio = Database['public']['Tables']['reparto_ratios']['Row'];
export type Settings = Database['public']['Tables']['settings']['Row'];

// Insert types (for creating new records)
export type UserInsert = Database['public']['Tables']['users']['Insert'];
export type PersonInsert = Database['public']['Tables']['persons']['Insert'];
export type AccountInsert = Database['public']['Tables']['accounts']['Insert'];
export type CategoryInsert = Database['public']['Tables']['categories']['Insert'];
export type TransactionInsert = Database['public']['Tables']['transactions']['Insert'];
export type BudgetInsert = Database['public']['Tables']['budgets']['Insert'];
export type SavingsGoalInsert = Database['public']['Tables']['savings_goals']['Insert'];
export type SavingsTransactionInsert = Database['public']['Tables']['savings_transactions']['Insert'];
export type SettingsInsert = Database['public']['Tables']['settings']['Insert'];

// Update types (for updating existing records)
export type UserUpdate = Database['public']['Tables']['users']['Update'];
export type PersonUpdate = Database['public']['Tables']['persons']['Update'];
export type AccountUpdate = Database['public']['Tables']['accounts']['Update'];
export type CategoryUpdate = Database['public']['Tables']['categories']['Update'];
export type TransactionUpdate = Database['public']['Tables']['transactions']['Update'];
export type BudgetUpdate = Database['public']['Tables']['budgets']['Update'];
export type SavingsGoalUpdate = Database['public']['Tables']['savings_goals']['Update'];
export type SavingsTransactionUpdate = Database['public']['Tables']['savings_transactions']['Update'];
export type SettingsUpdate = Database['public']['Tables']['settings']['Update'];

// ============================================================================
// VIEW & DISPLAY TYPES (for UI components - backward compatible)
// ============================================================================

export interface FinanceStat {
  label: string;
  value: number;
  percentage?: number;
  trend?: 'up' | 'down';
  icon?: string;
  color?: string;
}

export interface AccountSummary {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  status: AccountStatus;
}

export interface BudgetCategory {
  id: string;
  category: string;
  allocated: number;
  spent: number;
  remaining: number;
  percentage: number;
  status: BudgetStatus;
}

export interface GoalSummary {
  id: string;
  name: string;
  target: number | null;
  accumulated: number;
  percentage: number;
  priority: PriorityLevel;
  dueDate?: string;
  icon: string;
}

// ============================================================================
// FORM INPUT TYPES (for creating/updating records)
// ============================================================================

export interface CreateAccountInput {
  name: string;
  type: AccountType;
  current_balance?: number;
}

export interface CreateTransactionInput {
  account_id: string;
  category_id: string;
  person_id?: string;
  description: string;
  amount: number;
  type: TransactionType;
  payment_method?: string;
  status?: TransactionStatus;
  date?: string;
  note?: string;
}

export interface CreateBudgetInput {
  category_id: string;
  month: string; // YYYY-MM format
  monthly_limit: number;
}

export interface CreateSavingsGoalInput {
  name: string;
  description?: string;
  target: number;
  due_date?: string;
  priority?: PriorityLevel;
  icon?: string;
}

export interface AssignFundsToGoalInput {
  goal_id: string;
  account_id: string;
  amount: number;
  date?: string;
  note?: string;
}

// ============================================================================
// EXTENDED TYPES (entities with joined data for UI)
// ============================================================================

export interface TransactionWithDetails extends Transaction {
  account: Pick<Account, 'name' | 'type'>;
  category: Pick<Category, 'name' | 'icon' | 'type'>;
  person?: Pick<Person, 'name'>;
}

export interface BudgetWithCategory extends Budget {
  category: Pick<Category, 'name' | 'icon'>;
}

export interface SavingsGoalWithTransactions extends SavingsGoal {
  transactions: SavingsTransaction[];
}

export interface MonthlyData {
  month: string;
  income: number;
  expense: number;
}
