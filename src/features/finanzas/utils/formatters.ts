import {
  TransactionStatus,
  PriorityLevel,
  AccountType,
  BudgetCycle,
  TransactionStatusLabels,
  PriorityLabels,
  AccountTypeLabels,
  BudgetCycleLabels,
} from '../types';

/**
 * Convert transaction status from DB to display label
 */
export function formatTransactionStatus(status: TransactionStatus): string {
  return TransactionStatusLabels[status];
}

/**
 * Convert priority level from DB to display label
 */
export function formatPriority(priority: PriorityLevel): string {
  return PriorityLabels[priority];
}

/**
 * Convert account type from DB to display label
 */
export function formatAccountType(type: AccountType): string {
  return AccountTypeLabels[type];
}

/**
 * Convert budget cycle from DB to display label
 */
export function formatBudgetCycle(cycle: BudgetCycle): string {
  return BudgetCycleLabels[cycle];
}

/**
 * Get priority color for UI
 */
export function getPriorityColor(priority: PriorityLevel): string {
  const colors: Record<PriorityLevel, string> = {
    high: 'text-red-600 dark:text-red-400',
    medium: 'text-yellow-600 dark:text-yellow-400',
    low: 'text-green-600 dark:text-green-400',
  };
  return colors[priority];
}

/**
 * Get priority border color for UI
 */
export function getPriorityBorderColor(priority: PriorityLevel): string {
  const colors: Record<PriorityLevel, string> = {
    high: 'border-red-500',
    medium: 'border-yellow-500',
    low: 'border-green-500',
  };
  return colors[priority];
}

/**
 * Get status badge color
 */
export function getStatusBadgeColor(status: TransactionStatus): string {
  const colors: Record<TransactionStatus, string> = {
    completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  };
  return colors[status];
}

/**
 * Get account type icon
 */
export function getAccountTypeIcon(type: AccountType): string {
  const icons: Record<AccountType, string> = {
    bank: 'lucide:landmark',
    cash: 'lucide:wallet',
    credit_card: 'lucide:credit-card',
    wallet: 'lucide:smartphone',
    savings: 'lucide:piggy-bank',
  };
  return icons[type];
}

/**
 * Parse display label to transaction status (for form inputs)
 */
export function parseTransactionStatus(label: string): TransactionStatus | undefined {
  const entry = Object.entries(TransactionStatusLabels).find(([_, value]) => value === label);
  return entry ? (entry[0] as TransactionStatus) : undefined;
}

/**
 * Parse display label to priority level (for form inputs)
 */
export function parsePriority(label: string): PriorityLevel | undefined {
  const entry = Object.entries(PriorityLabels).find(([_, value]) => value === label);
  return entry ? (entry[0] as PriorityLevel) : undefined;
}
