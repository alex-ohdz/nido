"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BudgetCard } from "@/features/finanzas";
import { getBudgets, updateBudget } from "@/features/finanzas/api/budgets";
import { getCategories } from "@/features/finanzas/api/categories";
import { useAuth } from "@/contexts/AuthContext";
import type { Budget, Category } from "@/features/finanzas/types";

export default function FinanzasPresupuestoPage() {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    const [budgetData, catData] = await Promise.all([
      getBudgets(user.id),
      getCategories(user.id),
    ]);
    if (budgetData) setBudgets(budgetData);
    if (catData) setCategories(catData);
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleUpdateBudgetLimit = async (budgetId: string, newLimit: number) => {
    if (!user) return;
    const success = await updateBudget(budgetId, { monthly_limit: newLimit });
    if (success) {
      await loadData();
    }
  };

  const handleDuplicatePreviousMonth = () => {
    // TODO: Implementar duplicación de presupuestos del mes anterior
    console.log("Duplicar mes anterior - próximamente");
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const totalLimit = budgets.reduce((sum, b) => sum + b.monthly_limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalLimit - totalSpent;

  const exceedingBudgets = budgets.filter((b) => b.status === "exceeded");
  const warningBudgets = budgets.filter((b) => b.status === "warning");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-wide">Presupuestos</h1>
          <h4 className="text-lg text-gray-400">Control de gastos por categoría</h4>
        </div>
        <Button
          onClick={handleDuplicatePreviousMonth}
          className="flex items-center gap-2 px-3 tracking-wide bg-transparent hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 font-medium text-sm rounded-lg"
        >
          <Icon name={iconsMap.copy} size={18} />
          <p>Duplicar Mes Anterior</p>
        </Button>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-3">Presupuesto Total</div>
          <div className="text-3xl font-semibold text-cyan-500">
            {formatCurrency(totalLimit)}
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">Gastado</div>
          <div className="text-3xl font-semibold text-red-500">{formatCurrency(totalSpent)}</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {Math.round((totalSpent / totalLimit) * 100)}% del total
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-3">Disponible</div>
          <div
            className={`text-3xl font-semibold ${
              totalRemaining > 0 ? "text-emerald-500" : "text-red-500"
            }`}
          >
            {formatCurrency(totalRemaining)}
          </div>
        </div>
      </div>

      {/* Alertas */}
      {(exceedingBudgets.length > 0 || warningBudgets.length > 0) && (
        <div className="space-y-3">
          {exceedingBudgets.length > 0 && (
            <div className="rounded-lg bg-red-100 dark:bg-red-900/20 p-4 border border-red-200 dark:border-red-900/40">
              <div className="flex items-start gap-3">
                <Icon
                  name={iconsMap.alertCircle}
                  size={20}
                  className="text-red-600 dark:text-red-400 shrink-0 mt-0.5"
                />
                <div>
                  <p className="font-semibold text-red-700 dark:text-red-400">
                    Presupuestos excedidos
                  </p>
                  <p className="text-sm text-red-600 dark:text-red-400/80 mt-1">
                    {exceedingBudgets
                      .map((b) => categories.find((c) => c.id === b.category_id)?.name)
                      .join(", ")}
                  </p>
                </div>
              </div>
            </div>
          )}

          {warningBudgets.length > 0 && (
            <div className="rounded-lg bg-amber-100 dark:bg-amber-900/20 p-4 border border-amber-200 dark:border-amber-900/40">
              <div className="flex items-start gap-3">
                <Icon
                  name={iconsMap.alertTriangle}
                  size={20}
                  className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                />
                <div>
                  <p className="font-semibold text-amber-700 dark:text-amber-400">
                    Categorías en riesgo
                  </p>
                  <p className="text-sm text-amber-600 dark:text-amber-400/80 mt-1">
                    {warningBudgets
                      .map((b) => categories.find((c) => c.id === b.category_id)?.name)
                      .join(", ")}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cards de Presupuestos */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full text-center py-8 text-slate-500">Cargando presupuestos...</div>
        ) : budgets.length === 0 ? (
          <div className="col-span-full text-center py-8 text-slate-500">No hay presupuestos todavía.</div>
        ) : (
          budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              category={categories.find((c) => c.id === budget.category_id)}
              onUpdateLimit={handleUpdateBudgetLimit}
            />
          ))
        )}
      </div>
    </div>
  );
}
