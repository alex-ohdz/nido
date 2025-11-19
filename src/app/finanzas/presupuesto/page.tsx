import { BudgetProgressList, FinanceSummary } from "@/features/finanzas";
import { financeBudgets, financeSummaryStats } from "@/features/finanzas/data";

export default function FinanzasPresupuestoPage() {
  return (
    <div className="space-y-6">
      <FinanceSummary stats={financeSummaryStats} />
      <BudgetProgressList budgets={financeBudgets} />
    </div>
  );
}
