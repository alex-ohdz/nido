"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import { iconsMap, fmtEUR } from "@/lib";
import {
  FinanceSummary,
  MonthlyChartCard,
  AccountsOverview,
  GoalsOverview,
  PinnedGoalCard,
  DashboardSkeleton,
  DistribuirSueldoModal,
  RecentTransactions,
} from "@/features/finanzas/components";
import { useDashboard } from "@/features/finanzas/hooks/useDashboard";

export default function FinanzasDashboardPage() {
  const { loading, stats, yearlyData, accounts, pinnedGoals, goals, recentTransactions } = useDashboard();
  const [showDistribuir, setShowDistribuir] = useState(false);

  if (loading) return <DashboardSkeleton />;

  const incomestat = stats.find((s) => s.label === "Ingresos");
  const income     = incomestat?.value ?? 0;

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)]">
      <div className="flex items-start gap-3 shrink-0 flex-wrap w-full">
        <div className="flex-1 min-w-0">
          <FinanceSummary stats={stats} />
        </div>

        {/* Distribuir sueldo button */}
        <button
          onClick={() => setShowDistribuir(true)}
          className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800/60 rounded-xl hover:border-lime-400/30 hover:bg-zinc-800/60 transition-all duration-150 group shrink-0"
        >
          <div className="w-6 h-6 bg-lime-400/10 rounded-md flex items-center justify-center group-hover:bg-lime-400/20 transition-colors">
            <Icon name="lucide:split" size={13} className="text-lime-400" />
          </div>
          <div className="text-left">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 leading-none">
              Distribuir
            </p>
            <p className="text-sm font-bold font-mono text-zinc-100 tabular-nums leading-tight">
              {fmtEUR(income)}
            </p>
          </div>
        </button>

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

      <DistribuirSueldoModal
        isOpen={showDistribuir}
        onClose={() => setShowDistribuir(false)}
        initialIncome={income}
      />
    </div>
  );
}
