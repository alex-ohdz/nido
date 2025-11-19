import { FinanceSummary, GoalsOverview } from "@/features/finanzas";
import { financeGoals, financeSummaryStats } from "@/features/finanzas/data";

export default function FinanzasAhorrosPage() {
  return (
    <div className="space-y-6">
      <FinanceSummary stats={financeSummaryStats} />
      <GoalsOverview goals={financeGoals} />
    </div>
  );
}
