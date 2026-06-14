"use client";

import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";

interface MonthlyData {
  month: string;
  income: number;
  expense: number;
}

interface MonthlyChartCardProps {
  data: MonthlyData[];
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

interface TooltipEntry { name: string; value: number; color: string }
interface CustomTooltipProps { active?: boolean; payload?: TooltipEntry[]; label?: string }

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 px-3 py-2 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 text-sm">
      <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">{label}</p>
      {payload.map((e, i) => (
        <p key={i} style={{ color: e.color }} className="text-xs">
          {e.name}: {fmt(e.value)}
        </p>
      ))}
    </div>
  );
}

type ViewMode = "income" | "expense" | "both";

const modes: { key: ViewMode; label: string; icon: string; active: string; idle: string }[] = [
  {
    key: "income",
    label: "Ingresos",
    icon: iconsMap.trendUp,
    active: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400",
    idle: "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
  },
  {
    key: "expense",
    label: "Gastos",
    icon: iconsMap.trendDown,
    active: "bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400",
    idle: "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
  },
  {
    key: "both",
    label: "Ambos",
    icon: iconsMap.lineChart,
    active: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400",
    idle: "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
  },
];

export function MonthlyChartCard({ data }: MonthlyChartCardProps) {
  const [view, setView] = useState<ViewMode>("both");

  return (
    <div className="bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/50 rounded-xl p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Resumen anual</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">Ingresos y gastos por mes</p>
        </div>
        <div className="flex gap-1">
          {modes.map((m) => (
            <button
              key={m.key}
              onClick={() => setView(m.key)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                view === m.key ? m.active : m.idle
              }`}
            >
              <Icon name={m.icon} size={13} />
              <span className="hidden sm:inline">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center">
          <p className="text-sm text-slate-400 dark:text-slate-500">Sin datos para mostrar</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={210}>
          <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barSize={view === "both" ? 10 : 18}>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-slate-700" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: "currentColor" }}
              className="text-slate-500 dark:text-slate-400"
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "currentColor" }}
              className="text-slate-500 dark:text-slate-400"
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              axisLine={false}
              tickLine={false}
              width={36}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "currentColor", className: "text-slate-100 dark:text-slate-700/50" }} />
            {(view === "income" || view === "both") && (
              <Bar dataKey="income" name="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} />
            )}
            {(view === "expense" || view === "both") && (
              <Bar dataKey="expense" name="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
            )}
          </BarChart>
        </ResponsiveContainer>
      )}

      {/* Legend */}
      <div className="flex gap-4 mt-3 justify-end">
        {(view === "income" || view === "both") && (
          <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            Ingresos
          </span>
        )}
        {(view === "expense" || view === "both") && (
          <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
            Gastos
          </span>
        )}
      </div>
    </div>
  );
}
