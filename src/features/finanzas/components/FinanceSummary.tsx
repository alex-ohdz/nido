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
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Resumen financiero
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <Card
            key={index}
            className="border-slate-200/70 bg-white/90 dark:border-slate-800 dark:bg-slate-950/60 gap-2"
          >
            <CardHeader className="">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardDescription className="text-sx tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                    {stat.label}
                  </CardDescription>
                  <CardTitle className="text-3xl font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(stat.value)}
                  </CardTitle>
                </div>
                <span
                  className={cn(
                    "rounded-2xl p-3 text-base shadow-sm",
                    stat.color || "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                  )}
                >
                  <Icon name={stat.icon || iconsMap.coins} size={28} />
                </span>
              </div>
            </CardHeader>
            <CardContent className="">
              <p
                className={cn(
                  "flex items-center gap-2 text-sm font-semibold",
                  stat.trend === "up" ? "text-emerald-600" : "text-rose-500"
                )}
              >
                <Icon
                  name={
                    stat.trend === "up"
                      ? iconsMap.trendUp
                      : iconsMap.trendDown
                  }
                  size={16}
                />
                {stat.percentage}%
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
