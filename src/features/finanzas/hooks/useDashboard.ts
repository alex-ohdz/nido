"use client";

import { useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useHousehold } from "@/contexts";
import { getActiveAccounts } from "@/features/finanzas/api/accounts";
import { getMonthSummary, getYearlySummary, getTransactions } from "@/features/finanzas/api/transactions";
import { getSavingsGoals } from "@/features/finanzas/api/goals";
import { qk } from "@/lib/queryKeys";
import type {
  FinanceStat,
  Account,
  SavingsGoal,
  MonthlyData,
  GoalSummary,
  TransactionWithDetails,
} from "@/features/finanzas/types";

const RECENT_TX_LIMIT = 8;

function pct(current: number, prev: number): number {
  if (prev === 0) return 0;
  return Math.round(((current - prev) / prev) * 100 * 10) / 10;
}

function getMonthKeys() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const mon  = `${y}-${String(m).padStart(2, "0")}`;
  const prev = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  return { y, mon, prev };
}

export interface UseDashboardReturn {
  loading:     boolean;
  stats:       FinanceStat[];
  yearlyData:  MonthlyData[];
  accounts:    Account[];
  pinnedGoals: SavingsGoal[];
  goals:       GoalSummary[];
  recentTransactions: TransactionWithDetails[];
  reload:      () => void;
}

export function useDashboard(): UseDashboardReturn {
  const { householdId } = useHousehold();
  const queryClient = useQueryClient();

  const { y, mon, prev } = useMemo(() => getMonthKeys(), []);

  const { data: monthSummary, isPending: l1 } = useQuery({
    queryKey: qk.monthSummary(householdId, mon),
    queryFn:  () => getMonthSummary(mon),
    enabled:  !!householdId,
  });

  const { data: prevSummary, isPending: l2 } = useQuery({
    queryKey: qk.monthSummary(householdId, prev),
    queryFn:  () => getMonthSummary(prev),
    enabled:  !!householdId,
  });

  const { data: rawGoals, isPending: l3 } = useQuery({
    queryKey: qk.goals(householdId),
    queryFn:  () => getSavingsGoals(),
    enabled:  !!householdId,
    select:   (data) => data ?? [],
  });

  const { data: yearlyData = [], isPending: l4 } = useQuery({
    queryKey: qk.yearlySummary(householdId, y),
    queryFn:  () => getYearlySummary(y),
    enabled:  !!householdId,
    select:   (data) => (data ?? []) as MonthlyData[],
  });

  const { data: accounts = [], isPending: l5 } = useQuery({
    queryKey: qk.accountsActive(householdId),
    queryFn:  () => getActiveAccounts(),
    enabled:  !!householdId,
    select:   (data) => data ?? [],
  });

  const { data: recentTransactions = [], isPending: l6 } = useQuery({
    queryKey: qk.recentTransactions(householdId, RECENT_TX_LIMIT),
    queryFn:  () => getTransactions(RECENT_TX_LIMIT),
    enabled:  !!householdId,
    select:   (data) => (data ?? []) as TransactionWithDetails[],
  });

  const loading = !householdId || l1 || l2 || l3 || l4 || l5 || l6;

  const stats = useMemo<FinanceStat[]>(() => {
    if (!monthSummary) return [];
    const income  = monthSummary?.income  ?? 0;
    const expense = monthSummary?.expense ?? 0;
    const balance = accounts.reduce((s, a) => s + a.current_balance, 0);
    const incPct  = pct(income,  prevSummary?.income  ?? 0);
    const expPct  = pct(expense, prevSummary?.expense ?? 0);
    return [
      { label: "Balance Total", value: balance, trend: "up",                        percentage: 0,                icon: "mdi:wallet",       color: "bg-lime-400/10 text-lime-400" },
      { label: "Ingresos",      value: income,  trend: incPct >= 0 ? "up" : "down", percentage: Math.abs(incPct), icon: "mdi:trending-up",   color: "bg-lime-400/10 text-lime-400" },
      { label: "Gastos",        value: expense, trend: expPct >= 0 ? "up" : "down", percentage: Math.abs(expPct), icon: "mdi:trending-down", color: "bg-red-400/10 text-red-400"   },
    ];
  }, [monthSummary, prevSummary, accounts]);

  const pinnedGoals = useMemo(
    () => (rawGoals ?? []).filter((g) => g.pinned),
    [rawGoals],
  );

  const goals = useMemo(
    () =>
      (rawGoals ?? [])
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

  const reload = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: qk.monthSummary(householdId, mon) });
    void queryClient.invalidateQueries({ queryKey: qk.goals(householdId) });
    void queryClient.invalidateQueries({ queryKey: qk.yearlySummary(householdId, y) });
    void queryClient.invalidateQueries({ queryKey: qk.accountsActive(householdId) });
    void queryClient.invalidateQueries({ queryKey: qk.recentTransactions(householdId, RECENT_TX_LIMIT) });
  }, [queryClient, householdId, mon, y]);

  return { loading, stats, yearlyData, accounts, pinnedGoals, goals, recentTransactions, reload };
}
