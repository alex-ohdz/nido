"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { cn } from "@/lib/utils";
import type { FinanceStat } from "../../types";

interface FinanceSummaryProps {
  stats: FinanceStat[];
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(amount);

export function FinanceSummary({ stats }: FinanceSummaryProps) {
  return (
    <div className="grid grid-cols-3 gap-px bg-zinc-800/40 rounded-xl overflow-hidden" style={{ width: "fit-content" }}>
      {stats.map((stat, index) => (
        <div
          key={index}
          className="bg-zinc-900 px-4 py-3 flex items-center gap-3 hover:bg-zinc-800/50 transition-colors duration-150"
        >
          <span className={cn("p-1.5 shrink-0", stat.color || "bg-lime-400/10 text-lime-400")}>
            <Icon name={stat.icon || iconsMap.coins} size={13} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 leading-none mb-1">
              {stat.label}
            </p>
            <div className="flex items-baseline gap-2">
              <p className="text-base font-bold font-mono text-zinc-100 tabular-nums leading-none">
                {formatCurrency(stat.value)}
              </p>
              {(stat.percentage ?? 0) > 0 && (
                <span className={cn(
                  "flex items-center gap-0.5 text-[10px] font-medium",
                  stat.trend === "up" ? "text-lime-400" : "text-red-400"
                )}>
                  <Icon name={stat.trend === "up" ? iconsMap.trendUp : iconsMap.trendDown} size={9} />
                  {stat.percentage}%
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
