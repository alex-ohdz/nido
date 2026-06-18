"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getActiveAccounts } from "@/features/finanzas/api/accounts";
import { getMonthSummary, getYearlySummary } from "@/features/finanzas/api/transactions";
import { getSavingsGoals } from "@/features/finanzas/api/goals";
import type {
  FinanceStat,
  Account,
  SavingsGoal,
  MonthlyData,
  GoalSummary,
} from "@/features/finanzas/types";

function pct(current: number, prev: number): number {
  if (prev === 0) return 0;
  return Math.round(((current - prev) / prev) * 100 * 10) / 10;
}

export interface UseDashboardReturn {
  loading:     boolean;
  stats:       FinanceStat[];
  yearlyData:  MonthlyData[];
  accounts:    Account[];
  pinnedGoals: SavingsGoal[];
  goals:       GoalSummary[];
  reload:      () => void;
}

export function useDashboard(): UseDashboardReturn {
  const { user } = useAuth();

  const [stats,      setStats]      = useState<FinanceStat[]>([]);
  const [yearlyData, setYearlyData] = useState<MonthlyData[]>([]);
  const [accounts,   setAccounts]   = useState<Account[]>([]);
  const [rawGoals,   setRawGoals]   = useState<SavingsGoal[]>([]);
  const [loading,    setLoading]    = useState(true);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const now = new Date();
      const y = now.getFullYear();
      const m = now.getMonth() + 1;
      const mon  = `${y}-${String(m).padStart(2, "0")}`;
      const prev = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;

      const [monthSummary, prevSummary, goals, yearlyStats, accs] = await Promise.all([
        getMonthSummary(user.id, mon),
        getMonthSummary(user.id, prev),
        getSavingsGoals(user.id),
        getYearlySummary(user.id, y),
        getActiveAccounts(user.id),
      ]);

      const income  = monthSummary?.income  || 0;
      const expense = monthSummary?.expense || 0;
      const balance = accs.reduce((s, a) => s + a.current_balance, 0);

      const incPct = pct(income,  prevSummary?.income  ?? 0);
      const expPct = pct(expense, prevSummary?.expense ?? 0);

      setStats([
        { label: "Balance Total", value: balance, trend: "up",                  percentage: 0,                icon: "mdi:wallet",       color: "bg-lime-400/10 text-lime-400" },
        { label: "Ingresos",      value: income,  trend: incPct >= 0 ? "up" : "down", percentage: Math.abs(incPct), icon: "mdi:trending-up",   color: "bg-lime-400/10 text-lime-400" },
        { label: "Gastos",        value: expense, trend: expPct >= 0 ? "up" : "down", percentage: Math.abs(expPct), icon: "mdi:trending-down", color: "bg-red-400/10 text-red-400"  },
      ]);

      setRawGoals(goals || []);
      setYearlyData(yearlyStats || []);
      setAccounts(accs);
    } catch (err) {
      console.error("[dashboard] loadDashboard failed:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) loadDashboard();
    else setLoading(false);
  }, [user, loadDashboard]);

  const pinnedGoals = useMemo(() => rawGoals.filter((g) => g.pinned), [rawGoals]);

  const goals = useMemo(
    () =>
      rawGoals
        .filter((g) => !g.completed)
        .slice(0, 4)
        .map((g): GoalSummary => ({
          id:          g.id,
          name:        g.name,
          target:      g.target,
          accumulated: g.accumulated,
          percentage:  g.target ? Math.round((g.accumulated / g.target) * 100) : 0,
          priority:    g.priority,
          dueDate:     g.due_date ?? undefined,
          icon:        g.icon ?? "mdi:piggy-bank",
        })),
    [rawGoals],
  );

  const reload = useCallback(() => { void loadDashboard(); }, [loadDashboard]);

  return { loading, stats, yearlyData, accounts, pinnedGoals, goals, reload };
}
