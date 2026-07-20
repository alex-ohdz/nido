"use client";

import {
  FinanceSummary,
  MonthlyChartCard,
  AccountsOverview,
  GoalsOverview,
  PinnedGoalCard,
  DashboardSkeleton,
  RecentTransactions,
} from "@/features/finanzas/components";
import { useDashboard } from "@/features/finanzas/hooks/useDashboard";

export default function FinanzasDashboardPage() {
  const { loading, stats, yearlyData, accounts, pinnedGoals, goals, recentTransactions } = useDashboard();

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)]">
      <div className="flex items-start gap-3 shrink-0 flex-wrap w-full">
        <div className="flex-1 min-w-0">
          <FinanceSummary stats={stats} />
        </div>

        {pinnedGoals.length > 0 && (
          <div
            className="grid gap-px bg-zinc-800/40 rounded-xl overflow-hidden"
            style={{ gridTemplateColumns: `repeat(${pinnedGoals.length}, 11rem)` }}
          >
            {pinnedGoals.map((goal) => (
              <PinnedGoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 flex-1 min-h-0 mt-3 w-full">
        <div className="min-w-0 lg:col-span-2 h-full min-h-0">
          <MonthlyChartCard data={yearlyData} />
        </div>
        <div className="min-w-0 lg:col-span-1 h-full min-h-0">
          <RecentTransactions transactions={recentTransactions} />
        </div>
        <div className="min-w-0 lg:col-span-1">
          <AccountsOverview accounts={accounts} />
        </div>
        <div className="min-w-0 lg:col-span-1">
          <GoalsOverview goals={goals} />
        </div>
      </div>
    </div>
  );
}
