"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { GoalSummary } from "../types";

interface GoalsOverviewProps {
  goals: GoalSummary[];
}

const priorityColor: Record<GoalSummary["priority"], string> = {
  Alta: "bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300",
  Media:
    "bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
  Baja: "bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-slate-300",
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(value);

export function GoalsOverview({ goals }: GoalsOverviewProps) {
  return (
    <Card className="border-slate-200/70 bg-white/90 dark:border-slate-800 dark:bg-slate-900/70">
      <CardHeader>
        <CardTitle className="text-lg">Metas y objetivos</CardTitle>
        <CardDescription>
          Seguimiento visual sincronizado con el prototipo de nido-diseno.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {goals.map((goal) => {
          const progress = Math.min(100, Math.round((goal.saved / goal.target) * 100));
          return (
            <div
              key={goal.id}
              className="rounded-2xl border border-slate-200/70 p-4 dark:border-slate-800"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-base font-semibold text-slate-900 dark:text-white">
                    {goal.name}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {goal.description}
                  </p>
                </div>
                <Badge className={priorityColor[goal.priority]}>
                  {goal.priority}
                </Badge>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
                  <span>{formatCurrency(goal.saved)}</span>
                  <span>{formatCurrency(goal.target)}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${goal.accent}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{progress}% completado</span>
                  <span>{goal.dueDate}</span>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
