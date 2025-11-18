"use client";

import { Icon } from "@/components/ui";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { iconsMap } from "@/lib";
import { cn } from "@/lib/utils";
import type { FinanceStat } from "../types";

interface FinanceSummaryProps {
  stats: FinanceStat[];
}

export function FinanceSummary({ stats }: FinanceSummaryProps) {
  return (
    <section className="space-y-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Resumen financiero
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Indicadores clave que provienen del tablero de nido-diseno.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card
            key={stat.id}
            className="border-slate-200/70 bg-white/90 dark:border-slate-800 dark:bg-slate-900/70"
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardDescription className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </CardDescription>
                  <CardTitle className="text-3xl font-semibold text-slate-900 dark:text-white">
                    {stat.value}
                  </CardTitle>
                  {stat.sublabel ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {stat.sublabel}
                    </p>
                  ) : null}
                </div>
                <span
                  className={cn(
                    "rounded-2xl p-3 text-base shadow-sm",
                    stat.iconColor
                  )}
                >
                  <Icon name={stat.icon} size={28} />
                </span>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p
                className={cn(
                  "flex items-center gap-2 text-sm font-semibold",
                  stat.trend.isPositive
                    ? "text-emerald-600"
                    : "text-rose-500"
                )}
              >
                <Icon
                  name={
                    stat.trend.isPositive
                      ? iconsMap.trendUp
                      : iconsMap.trendDown
                  }
                  size={16}
                />
                {stat.trend.value}
                {stat.trend.label ? (
                  <span className="font-normal text-slate-500 dark:text-slate-400">
                    {stat.trend.label}
                  </span>
                ) : null}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
