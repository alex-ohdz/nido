import {
  FinanceSummary,
  AccountsOverview,
  BudgetProgressList,
  GoalsOverview,
  RecentTransactions,
} from "@/features/finanzas";
import {
  financeAccounts,
  financeBudgets,
  financeGoals,
  financeSummaryStats,
  financeTransactions,
} from "@/features/finanzas/data";

export default function FinanzasDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm">
        <p className="text-slate-600 dark:text-slate-300 text-center">Área de contenido principal</p>
      </div>

      <FinanceSummary stats={financeSummaryStats} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <AccountsOverview accounts={financeAccounts} />
          <BudgetProgressList budgets={financeBudgets} />
        </div>
        <GoalsOverview goals={financeGoals} />
      </div>

      <RecentTransactions transactions={financeTransactions} />
    </div>
  );
}
