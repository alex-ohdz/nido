import { FinanceSummary, RecentTransactions } from "@/features/finanzas";
import { financeSummaryStats, financeTransactions } from "@/features/finanzas/data";

export default function FinanzasTransaccionesPage() {
  return (
    <div className="space-y-6">
      <FinanceSummary stats={financeSummaryStats} />
      <RecentTransactions transactions={financeTransactions} />
    </div>
  );
}
