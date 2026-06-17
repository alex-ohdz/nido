"use client";

import { cn } from "@/lib/utils";
import type { BudgetCategory } from "../../types";

interface BudgetProgressListProps {
  budgets: BudgetCategory[];
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

const barColor: Record<BudgetCategory["status"], string> = {
  exceeded: "bg-red-400",
  warning:  "bg-amber-400",
  ok:       "bg-lime-400",
};

const textColor: Record<BudgetCategory["status"], string> = {
  exceeded: "text-red-400",
  warning:  "text-amber-400",
  ok:       "text-zinc-400",
};

export function BudgetProgressList({ budgets }: BudgetProgressListProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl p-5">
      <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-4">
        Presupuestos activos
      </p>
      <div className="space-y-4">
        {budgets.map((budget) => {
          const pct = Math.min(100, Math.round((budget.spent / budget.allocated) * 100));
          return (
            <div key={budget.id}>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-medium text-zinc-200 truncate">{budget.category}</p>
                <p className={cn("text-xs font-semibold font-mono tabular-nums shrink-0 ml-3", textColor[budget.status])}>
                  {budget.remaining < 0 ? "-" : ""}{fmt(Math.abs(budget.remaining))}
                </p>
              </div>
              <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all", barColor[budget.status])}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex justify-between mt-1">
                <p className="text-[10px] text-zinc-600 font-mono">{fmt(budget.spent)}</p>
                <p className="text-[10px] text-zinc-600 font-mono">{fmt(budget.allocated)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
