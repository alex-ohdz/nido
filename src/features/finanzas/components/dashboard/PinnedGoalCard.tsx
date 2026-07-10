"use client";

import { Icon } from "@/components/ui";
import { fmtEUR } from "@/lib/utils";
import type { SavingsGoal } from "../../types";

export function PinnedGoalCard({ goal }: { goal: SavingsGoal }) {
  const pct = goal.target
    ? Math.min(Math.round((goal.accumulated / goal.target) * 100), 100)
    : 0;
  return (
    <div className="bg-zinc-900 px-4 py-3 flex items-center gap-3 hover:bg-zinc-800/50 transition-colors duration-150 min-w-44">
      <span className="p-1.5 bg-lime-400/10 shrink-0">
        <Icon name={goal.icon || "mdi:piggy-bank"} size={13} className="text-lime-400" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 leading-none mb-1 truncate">
          {goal.name}
        </p>
        <div className="flex items-baseline gap-2">
          <p className="text-base font-bold font-mono text-zinc-100 tabular-nums leading-none">
            {fmtEUR(goal.accumulated)}
          </p>
          <span className="text-[10px] font-medium text-lime-400">{pct}%</span>
        </div>
      </div>
    </div>
  );
}
