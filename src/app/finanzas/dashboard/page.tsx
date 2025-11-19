import { FinanceSummary } from "@/features/finanzas";
import { financeSummaryStats } from "@/features/finanzas/data";

export default function FinanzasDashboardPage() {
  return (
    <div className="space-y-6">
      <FinanceSummary stats={financeSummaryStats} />
    </div>
  );
}
