export interface DashboardCard {
  title: string;
  value: string;
  icon: string;
}

export interface DashboardData {
  cards: DashboardCard[];
}

export interface FinanceTrend {
  value: string;
  isPositive: boolean;
  label?: string;
}

export interface FinanceStat {
  id: string;
  label: string;
  value: string;
  icon: string;
  iconColor: string;
  sublabel?: string;
  trend: FinanceTrend;
}

export interface AccountSummary {
  id: string;
  name: string;
  institution: string;
  balance: string;
  type: string;
  icon: string;
  accentColor: string;
  trend: FinanceTrend;
}

export interface BudgetCategory {
  id: string;
  name: string;
  spent: number;
  limit: number;
  barColor: string;
  trend: FinanceTrend;
}

export interface GoalSummary {
  id: string;
  name: string;
  description: string;
  saved: number;
  target: number;
  dueDate: string;
  priority: "Alta" | "Media" | "Baja";
  accent: string;
}

export interface FinanceTransaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  method: string;
  type: "income" | "expense";
  status: "Completado" | "Pendiente";
}

export interface Account {
  id: string;
  name: string;
  type: "Sueldo" | "Efectivo" | "Ahorro";
  currentBalance: number;
  status: "active" | "inactive";
  createdAt: Date;
}

export interface Transaction {
  id: string;
  date: Date;
  account: string;
  person: "Ivett" | "Alex";
  category: string;
  type: "income" | "expense";
  amount: number;
  note?: string;
}

export interface Category {
  id: string;
  name: string;
  type: "income" | "expense" | "both";
  icon: string;
}

export interface Budget {
  id: string;
  category: string;
  month: string;
  monthlyLimit: number;
  spent: number;
  status: "ok" | "warning" | "exceeded";
}

export interface FinanceDashboardData {
  stats: FinanceStat[];
  accounts: AccountSummary[];
  budgets: BudgetCategory[];
  goals: GoalSummary[];
  transactions: FinanceTransaction[];
}

export interface SavingsGoal {
  id: string;
  name: string;
  description: string;
  target: number;
  accumulated: number;
  dueDate: string;
  priority: "Alta" | "Media" | "Baja";
  icon: string;
}
