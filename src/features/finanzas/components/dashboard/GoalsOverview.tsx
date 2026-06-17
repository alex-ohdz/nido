"use client";

import { cn } from "@/lib/utils";
import type { GoalSummary } from "../../types";

interface GoalsOverviewProps {
  goals: GoalSummary[];
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

const priorityDot: Record<GoalSummary["priority"], string> = {
  high:   "bg-red-400",
  medium: "bg-amber-400",
  low:    "bg-zinc-500",
};

export function GoalsOverview({ goals }: GoalsOverviewProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 border-b border-zinc-800/60 shrink-0">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500">Objetivos de ahorro</p>
      </div>

      {/* Scrollable list */}
      <div className="overflow-y-auto flex-1 min-h-0">
        {goals.length === 0 ? (
          <div className="flex items-center justify-center h-20">
            <p className="text-xs text-zinc-600">Sin objetivos activos</p>
          </div>
        ) : (
          <div className="px-5 py-3 space-y-4">
            {goals.map((goal) => {
              const pct = Math.min(100, goal.percentage);
              return (
                <div key={goal.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", priorityDot[goal.priority])} />
                      <p className="text-xs font-medium text-zinc-200 truncate">{goal.name}</p>
                    </div>
                    <p className="text-[10px] text-zinc-500 shrink-0 ml-2">{pct}%</p>
                  </div>
                  <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-lime-400 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <p className="text-[10px] text-zinc-600 font-mono">{fmt(goal.accumulated)}</p>
                    {goal.target != null && <p className="text-[10px] text-zinc-600 font-mono">{fmt(goal.target)}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
