"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { cn } from "@/lib/utils";
import type { FinanceStat } from "../types";

interface FinanceSummaryProps {
  stats: FinanceStat[];
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(amount);

export function FinanceSummary({ stats }: FinanceSummaryProps) {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/50 rounded-xl p-4 flex items-center gap-3"
        >
          <span
            className={cn(
              "rounded-xl p-2.5 shrink-0",
              stat.color || "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
            )}
          >
            <Icon name={stat.icon || iconsMap.coins} size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mb-0.5">{stat.label}</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
              {formatCurrency(stat.value)}
            </p>
            <p
              className={cn(
                "flex items-center gap-0.5 text-xs font-medium mt-0.5",
                stat.trend === "up" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500 dark:text-rose-400"
              )}
            >
              <Icon
                name={stat.trend === "up" ? iconsMap.trendUp : iconsMap.trendDown}
                size={12}
              />
              {stat.percentage}%
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
