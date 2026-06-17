"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import {
  FinanceSummary,
  MonthlyChartCard,
  AccountsOverview,
  GoalsOverview,
} from "@/features/finanzas/components";
import { useAuth } from "@/contexts/AuthContext";
import {
  getActiveAccounts,
  getTotalBalance,
} from "@/features/finanzas/api/accounts";
import {
  getMonthSummary,
  getYearlySummary,
} from "@/features/finanzas/api/transactions";
import { getSavingsGoals } from "@/features/finanzas/api/goals";
import type {
  FinanceStat,
  Account,
  GoalSummary,
  SavingsGoal,
} from "@/features/finanzas/types";

interface MonthlyData {
  month: string;
  income: number;
  expense: number;
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(v);

function calcPct(current: number, prev: number) {
  if (prev === 0) return 0;
  return Math.round(((current - prev) / prev) * 100 * 10) / 10;
}

// Pinned goal stat card — matches FinanceSummary card style
function PinnedGoalCard({ goal }: { goal: SavingsGoal }) {
  const pct = goal.target
    ? Math.min(Math.round((goal.accumulated / goal.target) * 100), 100)
    : 0;
  return (
    <div className="bg-zinc-900 px-4 py-3 flex items-center gap-3 hover:bg-zinc-800/50 transition-colors duration-150 min-w-44">
      <span className="p-1.5 bg-lime-400/10 shrink-0">
        <Icon
          name={goal.icon || "mdi:piggy-bank"}
          size={13}
          className="text-lime-400"
        />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 leading-none mb-1 truncate">
          {goal.name}
        </p>
        <div className="flex items-baseline gap-2">
          <p className="text-base font-bold font-mono text-zinc-100 tabular-nums leading-none">
            {fmt(goal.accumulated)}
          </p>
          <span className="text-[10px] font-medium text-lime-400">{pct}%</span>
        </div>
      </div>
    </div>
  );
}

const defaultStats: FinanceStat[] = [
  {
    label: "Balance Total",
    value: 0,
    trend: "up",
    percentage: 0,
    icon: "mdi:wallet",
    color: "bg-lime-400/10 text-lime-400",
  },
  {
    label: "Ingresos",
    value: 0,
    trend: "up",
    percentage: 0,
    icon: "mdi:trending-up",
    color: "bg-lime-400/10 text-lime-400",
  },
  {
    label: "Gastos",
    value: 0,
    trend: "down",
    percentage: 0,
    icon: "mdi:trending-down",
    color: "bg-red-400/10 text-red-400",
  },
];

export default function FinanzasDashboardPage() {
  const { user } = useAuth();

  const [stats, setStats] = useState<FinanceStat[]>(defaultStats);
  const [yearlyData, setYearlyData] = useState<MonthlyData[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [goals, setGoals] = useState<GoalSummary[]>([]);
  const [allGoals, setAllGoals] = useState<SavingsGoal[]>([]);
  const [currentMonth, setCurrentMonth] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const now = new Date();
      const y = now.getFullYear();
      const m = now.getMonth() + 1;
      const mon = `${y}-${String(m).padStart(2, "0")}`;
      const prev =
        m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;

      setCurrentMonth(mon);

      const [
        balance,
        monthSummary,
        prevSummary,
        rawGoals,
        yearlyStats,
        accs,
      ] = await Promise.all([
        getTotalBalance(user.id),
        getMonthSummary(user.id, mon),
        getMonthSummary(user.id, prev),
        getSavingsGoals(user.id),
        getYearlySummary(user.id, y),
        getActiveAccounts(user.id),
      ]);

      const income = monthSummary?.income || 0;
      const expense = monthSummary?.expense || 0;

      const incomePct = calcPct(income, prevSummary?.income || 0);
      const expensePct = calcPct(expense, prevSummary?.expense || 0);

      setStats([
        {
          label: "Balance Total",
          value: balance || 0,
          trend: "up",
          percentage: 0,
          icon: "mdi:wallet",
          color: "bg-lime-400/10 text-lime-400",
        },
        {
          label: "Ingresos",
          value: income,
          trend: incomePct >= 0 ? "up" : "down",
          percentage: Math.abs(incomePct),
          icon: "mdi:trending-up",
          color: "bg-lime-400/10 text-lime-400",
        },
        {
          label: "Gastos",
          value: expense,
          trend: expensePct >= 0 ? "up" : "down",
          percentage: Math.abs(expensePct),
          icon: "mdi:trending-down",
          color: "bg-red-400/10 text-red-400",
        },
      ]);

      setAllGoals(rawGoals || []);
      setYearlyData(yearlyStats || []);
      setAccounts(accs);
      setGoals(
        (rawGoals || [])
          .filter((g) => !g.completed)
          .slice(0, 4)
          .map((g) => ({
            id: g.id,
            name: g.name,
            target: g.target,
            accumulated: g.accumulated,
            percentage: g.target
              ? Math.round((g.accumulated / g.target) * 100)
              : 0,
            priority: g.priority,
            dueDate: g.due_date ?? undefined,
            icon: g.icon ?? "mdi:piggy-bank",
          })),
      );
    } catch (err) {
      console.error("[dashboard] loadDashboard failed:", err);
      setStats(defaultStats);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (user) loadDashboard();
    else setLoading(false);
  }, [user]);

  const pinnedGoals = allGoals.filter((g) => g.pinned);

  if (loading) {
    return (
      <div className="flex flex-col h-[calc(100vh-7rem)]">
        <div className="grid grid-cols-3 gap-px bg-zinc-800/40 rounded-xl overflow-hidden shrink-0 w-full">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-zinc-900 h-14 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 flex-1 min-h-0 mt-3">
          <div className="bg-zinc-900 rounded-xl animate-pulse min-h-80" />
          <div className="bg-zinc-900 rounded-xl animate-pulse min-h-80" />
          <div className="bg-zinc-900 rounded-xl animate-pulse min-h-80" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)]">
      {/* Stats + pinned goals */}
      <div className="flex items-start gap-3 shrink-0 flex-wrap w-full">
        <div className="flex-1 min-w-0">
          <FinanceSummary stats={stats} />
        </div>

        {pinnedGoals.length > 0 && (
          <div
            className="grid gap-px bg-zinc-800/40 rounded-xl overflow-hidden"
            style={{
              gridTemplateColumns: `repeat(${pinnedGoals.length}, 11rem)`,
            }}
          >
            {pinnedGoals.map((goal) => (
              <PinnedGoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        )}
      </div>

      {/* 5-column grid fills remaining height */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 flex-1 min-h-0 mt-3 w-full">
        <div className="min-w-0 lg:col-span-3 h-full min-h-0">
          <MonthlyChartCard data={yearlyData} />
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
