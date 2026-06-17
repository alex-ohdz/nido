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
    <div className="bg-zinc-900 border border-zinc-700 px-3 py-2.5 shadow-xl text-xs">
      <p className="font-semibold text-zinc-300 mb-1.5 tracking-wide">{label}</p>
      {payload.map((e, i) => (
        <p key={i} style={{ color: e.color }} className="font-medium">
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
    active: "bg-lime-400/10 text-lime-400 border border-lime-400/20",
    idle: "text-zinc-600 hover:text-zinc-300 border border-transparent",
  },
  {
    key: "expense",
    label: "Gastos",
    icon: iconsMap.trendDown,
    active: "bg-red-400/10 text-red-400 border border-red-400/20",
    idle: "text-zinc-600 hover:text-zinc-300 border border-transparent",
  },
  {
    key: "both",
    label: "Ambos",
    icon: iconsMap.lineChart,
    active: "bg-zinc-700 text-zinc-100 border border-zinc-600",
    idle: "text-zinc-600 hover:text-zinc-300 border border-transparent",
  },
];

export function MonthlyChartCard({ data }: MonthlyChartCardProps) {
  const [view, setView] = useState<ViewMode>("both");

  return (
    <div className="bg-zinc-900 border border-zinc-800/60 p-5 rounded-xl h-full min-h-0 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-zinc-100">Resumen anual</p>
          <p className="text-xs text-zinc-600 mt-0.5">Ingresos y gastos por mes</p>
        </div>
        <div className="flex gap-1">
          {modes.map((m) => (
            <button
              key={m.key}
              onClick={() => setView(m.key)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                view === m.key ? m.active : m.idle
              }`}
            >
              <Icon name={m.icon} size={12} />
              <span className="hidden sm:inline">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      {data.length === 0 ? (
        <div className="h-full min-h-36 flex flex-col items-center justify-center gap-2">
          <p className="text-xs text-zinc-600">Sin datos para mostrar</p>
        </div>
      ) : (
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barSize={view === "both" ? 8 : 16}>
              <CartesianGrid strokeDasharray="2 4" stroke="#27272a" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 10, fill: "#52525b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#52525b" }}
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "#ffffff08" }} />
              {(view === "income" || view === "both") && (
                <Bar dataKey="income" name="Ingresos" fill="#a3e635" radius={[2, 2, 0, 0]} />
              )}
              {(view === "expense" || view === "both") && (
                <Bar dataKey="expense" name="Gastos" fill="#f87171" radius={[2, 2, 0, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Legend */}
      <div className="flex gap-5 mt-4 justify-end border-t border-zinc-800/60 pt-3">
        {(view === "income" || view === "both") && (
          <span className="flex items-center gap-1.5 text-xs text-zinc-600">
            <span className="w-2 h-2 bg-lime-400 inline-block" />
            Ingresos
          </span>
        )}
        {(view === "expense" || view === "both") && (
          <span className="flex items-center gap-1.5 text-xs text-zinc-600">
            <span className="w-2 h-2 bg-red-400 inline-block" />
            Gastos
          </span>
        )}
      </div>
    </div>
  );
}
