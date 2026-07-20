"use client";

import { useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useHousehold } from "@/contexts";
import { getCategoriesByType } from "@/features/finanzas/api/categories";
import { getBudgetsByMonth, createBudget, updateBudget } from "@/features/finanzas/api/budgets";
import { getSavingsGoals, addFundsToGoal } from "@/features/finanzas/api/goals";
import { getActiveAccounts } from "@/features/finanzas/api/accounts";
import { qk } from "@/lib/queryKeys";
import type { Category, SavingsGoal, Account } from "@/features/finanzas/types";

export interface BudgetRow {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  budgetId?: string;
  amount: string;
}

export interface GoalRow {
  goalId: string;
  goalName: string;
  goalIcon: string;
  accumulated: number;
  target: number | null;
  amount: string;
}

type BudgetWithCategory = {
  id: string;
  category_id: string;
  monthly_limit: number;
  category?: { name: string; icon: string | null } | null;
};

export function useDistribuirSueldo() {
  const { householdId } = useHousehold();
  const queryClient = useQueryClient();

  const month = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  }, []);

  const { data: budgets = [], isPending: l1 } = useQuery({
    queryKey: qk.budgets(householdId, month),
    queryFn:  () => getBudgetsByMonth(month).then((d) => (d ?? []) as BudgetWithCategory[]),
    enabled:  !!householdId,
  });

  const { data: expenseCategories = [], isPending: l2 } = useQuery({
    queryKey: [...qk.categories(householdId), "expense"],
    queryFn:  () => getCategoriesByType("expense"),
    enabled:  !!householdId,
  });

  const { data: activeGoals = [], isPending: l3 } = useQuery({
    queryKey: qk.goals(householdId),
    queryFn:  () => getSavingsGoals().then((d) => (d ?? []).filter((g) => !g.completed)),
    enabled:  !!householdId,
  });

  const { data: accounts = [], isPending: l4 } = useQuery({
    queryKey: qk.accountsActive(householdId),
    queryFn:  () => getActiveAccounts().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const loading = !householdId || l1 || l2 || l3 || l4;

  const save = useCallback(
    async (
      budgetRows: BudgetRow[],
      goalRows: GoalRow[],
      selectedAccountId: string,
    ) => {
      if (!householdId) return;

      await Promise.all(
        budgetRows
          .filter((r) => parseFloat(r.amount) > 0)
          .map((r) => {
            const limit = parseFloat(r.amount);
            if (r.budgetId) return updateBudget(r.budgetId, { monthly_limit: limit });
            return createBudget(householdId, {
              category_id:   r.categoryId,
              month,
              monthly_limit: limit,
              spent:         0,
            });
          }),
      );

      if (selectedAccountId) {
        await Promise.all(
          goalRows
            .filter((r) => parseFloat(r.amount) > 0)
            .map((r) =>
              addFundsToGoal(
                householdId,
                r.goalId,
                selectedAccountId,
                parseFloat(r.amount),
                "Distribución de sueldo",
              ),
            ),
        );
      }

      void queryClient.invalidateQueries({ queryKey: qk.budgets(householdId, month) });
      void queryClient.invalidateQueries({ queryKey: qk.goals(householdId) });
      void queryClient.invalidateQueries({ queryKey: qk.accountsActive(householdId) });
      void queryClient.invalidateQueries({ queryKey: qk.monthSummary(householdId, month.slice(0, 7)) });
    },
    [householdId, month, queryClient],
  );

  return {
    month,
    budgets,
    expenseCategories,
    activeGoals,
    accounts,
    loading,
    save,
  };
}
