"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { BudgetCategory } from "../types";

interface BudgetProgressListProps {
  budgets: BudgetCategory[];
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);

export function BudgetProgressList({ budgets }: BudgetProgressListProps) {
  return (
    <Card className="border-slate-200/70 bg-white/90 dark:border-slate-800 dark:bg-slate-900/70">
      <CardHeader>
        <CardTitle className="text-lg">Presupuestos activos</CardTitle>
        <CardDescription>
          Control mensual que replica el layout del espacio nido-diseno.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {budgets.map((budget) => {
          const progress = Math.min(100, Math.round((budget.spent / budget.limit) * 100));
          return (
            <div key={budget.id} className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">
                    {budget.name}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {formatCurrency(budget.spent)} de {formatCurrency(budget.limit)}
                  </p>
                </div>
                <p
                  className={cn(
                    "text-sm font-semibold",
                    budget.trend.isPositive
                      ? "text-emerald-600"
                      : "text-rose-500"
                  )}
                >
                  {budget.trend.value}
                </p>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={cn(
                    "h-full rounded-full bg-gradient-to-r",
                    budget.barColor
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
              {budget.trend.label ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {budget.trend.label}
                </p>
              ) : null}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
