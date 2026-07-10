"use client";

import { useState, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useHousehold } from "@/contexts";
import {
  getBudgetsByMonth,
  createBudget,
  updateBudget,
  deleteBudget,
} from "@/features/finanzas/api/budgets";
import { getCategories } from "@/features/finanzas/api/categories";
import { fmtLocalDate } from "@/lib";
import { qk } from "@/lib/queryKeys";
import type { Budget, Category } from "@/features/finanzas/types";

function monthKey(y: number, m: number) {
  return `${y}-${String(m).padStart(2, "0")}-01`;
}

function prevMonthKey(key: string): string {
  const [y, mo] = key.split("-").map(Number);
  return mo === 1 ? monthKey(y - 1, 12) : monthKey(y, mo - 1);
}

function nextMonthKey(key: string): string {
  const [y, mo] = key.split("-").map(Number);
  return mo === 12 ? monthKey(y + 1, 1) : monthKey(y, mo + 1);
}

function currentMonthKey(): string {
  const now = new Date();
  return monthKey(now.getFullYear(), now.getMonth() + 1);
}

export interface PresupuestoStats {
  totalLimit:      number;
  totalSpent:      number;
  totalRemaining:  number;
  usedPct:         number;
  exceeded:        Budget[];
  warning:         Budget[];
  usedCategoryIds: string[];
  isCurrentMonth:  boolean;
}

export interface UsePresupuestoReturn {
  loading:     boolean;
  budgets:     Budget[];
  categories:  Category[];
  month:       string;
  monthLabel:  string;
  duplicating: boolean;
  stats:       PresupuestoStats;
  goToPrev:    () => void;
  goToNext:    () => void;
  goToToday:   () => void;
  handleCreate:      (categoryId: string, monthlyLimit: number) => Promise<void>;
  handleUpdateLimit: (budgetId: string, newLimit: number) => Promise<void>;
  handleDelete:      (budgetId: string) => Promise<void>;
  handleDuplicate:   () => Promise<void>;
}

export function usePresupuesto(): UsePresupuestoReturn {
  const { householdId } = useHousehold();
  const queryClient = useQueryClient();

  const [month,       setMonth]       = useState(currentMonthKey());
  const [duplicating, setDuplicating] = useState(false);

  const { data: budgets = [], isPending: l1 } = useQuery({
    queryKey: qk.budgets(householdId, month),
    queryFn:  () => getBudgetsByMonth(month).then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const { data: categories = [], isPending: l2 } = useQuery({
    queryKey: qk.categories(householdId),
    queryFn:  () => getCategories().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const loading = !householdId || l1 || l2;

  const stats = useMemo<PresupuestoStats>(() => {
    const totalLimit     = budgets.reduce((s, b) => s + b.monthly_limit, 0);
    const totalSpent     = budgets.reduce((s, b) => s + b.spent, 0);
    const totalRemaining = totalLimit - totalSpent;
    const usedPct        = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;
    const exceeded       = budgets.filter((b) => b.status === "exceeded");
    const warning        = budgets.filter((b) => b.status === "warning");
    const usedCategoryIds = budgets.map((b) => b.category_id);
    const isCurrentMonth  = month === currentMonthKey();
    return { totalLimit, totalSpent, totalRemaining, usedPct, exceeded, warning, usedCategoryIds, isCurrentMonth };
  }, [budgets, month]);

  const monthLabel = useMemo(
    () => fmtLocalDate(month, { month: "long", year: "numeric" }),
    [month],
  );

  const goToPrev  = useCallback(() => setMonth((m) => prevMonthKey(m)), []);
  const goToNext  = useCallback(() => setMonth((m) => nextMonthKey(m)), []);
  const goToToday = useCallback(() => setMonth(currentMonthKey()), []);

  const invalidateBudgets = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: qk.budgets(householdId, month) });
  }, [queryClient, householdId, month]);

  const handleCreate = useCallback(
    async (categoryId: string, monthlyLimit: number) => {
      if (!householdId) return;
      await createBudget(householdId, { category_id: categoryId, month, monthly_limit: monthlyLimit, spent: 0 });
      invalidateBudgets();
    },
    [householdId, month, invalidateBudgets],
  );

  const handleUpdateLimit = useCallback(
    async (budgetId: string, newLimit: number) => {
      await updateBudget(budgetId, { monthly_limit: newLimit });
      invalidateBudgets();
    },
    [invalidateBudgets],
  );

  const handleDelete = useCallback(
    async (budgetId: string) => {
      await deleteBudget(budgetId);
      invalidateBudgets();
    },
    [invalidateBudgets],
  );

  const handleDuplicate = useCallback(async () => {
    if (!householdId || duplicating) return;
    setDuplicating(true);
    try {
      const prev        = prevMonthKey(month);
      const prevBudgets = await getBudgetsByMonth(prev);
      const usedIds     = new Set(budgets.map((b) => b.category_id));
      const toCreate    = (prevBudgets || []).filter((b) => !usedIds.has(b.category_id));
      await Promise.all(
        toCreate.map((b) =>
          createBudget(householdId, {
            category_id:   b.category_id,
            month,
            monthly_limit: b.monthly_limit,
            spent:         0,
          }),
        ),
      );
      invalidateBudgets();
    } finally {
      setDuplicating(false);
    }
  }, [householdId, duplicating, month, budgets, invalidateBudgets]);

  return {
    loading, budgets, categories, month, monthLabel,
    duplicating,
    stats,
    goToPrev, goToNext, goToToday,
    handleCreate, handleUpdateLimit, handleDelete, handleDuplicate,
  };
}
