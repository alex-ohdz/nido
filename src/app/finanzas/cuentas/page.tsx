import { AccountsOverview, FinanceSummary } from "@/features/finanzas";
import { financeAccounts, financeSummaryStats } from "@/features/finanzas/data";

export default function FinanzasCuentasPage() {
  return (
    <div className="space-y-6">
      <FinanceSummary stats={financeSummaryStats} />
      <AccountsOverview accounts={financeAccounts} />
    </div>
  );
}
