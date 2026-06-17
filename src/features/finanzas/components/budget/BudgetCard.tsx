"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { cn } from "@/lib/utils";
import type { Budget, Category } from "../../types";

interface BudgetCardProps {
  budget: Budget;
  category?: Category;
  onUpdateLimit: (budgetId: string, newLimit: number) => void;
  onDelete: (budgetId: string) => void;
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

function fmtMonth(monthStr: string) {
  const [y, mo] = monthStr.slice(0, 7).split("-").map(Number);
  return new Date(y, mo - 1, 1).toLocaleDateString("es-ES", { month: "long", year: "numeric" });
}

const statusBorder: Record<string, string> = {
  exceeded: "border-red-400/30",
  warning:  "border-amber-400/30",
  ok:       "border-zinc-800/60",
};

const progressColor: Record<string, string> = {
  exceeded: "bg-red-400",
  warning:  "bg-amber-400",
  ok:       "bg-lime-400",
};

const statusDot: Record<string, string> = {
  exceeded: "bg-red-400",
  warning:  "bg-amber-400",
  ok:       "bg-lime-400",
};

export function BudgetCard({ budget, category, onUpdateLimit, onDelete }: BudgetCardProps) {
  const [editing, setEditing] = useState(false);
  const [newLimit, setNewLimit] = useState(budget.monthly_limit.toString());

  const pct       = budget.monthly_limit > 0 ? (budget.spent / budget.monthly_limit) * 100 : 0;
  const remaining = budget.monthly_limit - budget.spent;
  const status    = budget.status ?? "ok";

  const handleSave = () => {
    const limit = parseFloat(newLimit);
    if (!isNaN(limit) && limit >= 0) {
      onUpdateLimit(budget.id, limit);
      setEditing(false);
    }
  };

  return (
    <div className={cn("bg-zinc-900 rounded-xl border p-5 flex flex-col gap-4 transition-colors", statusBorder[status])}>

      {/* Top row: icon + name + edit button */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3 min-w-0">
          {category?.icon ? (
            <div className="p-2 bg-zinc-800 rounded-lg shrink-0">
              <Icon name={category.icon} size={16} className="text-zinc-400" />
            </div>
          ) : (
            <div className="p-2 bg-zinc-800 rounded-lg shrink-0">
              <Icon name={iconsMap.budget} size={16} className="text-zinc-400" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", statusDot[status])} />
              <p className="text-sm font-semibold text-zinc-100 truncate">
                {category?.name || "Categoría"}
              </p>
            </div>
            <p className="text-[10px] text-zinc-600 mt-0.5 capitalize">{fmtMonth(budget.month)}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => { setEditing(!editing); setNewLimit(budget.monthly_limit.toString()); }}
            className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
            title={editing ? "Cancelar" : "Editar límite"}
          >
            <Icon name={editing ? iconsMap.close : iconsMap.edit} size={13} className="text-zinc-500" />
          </button>
          {!editing && (
            <button
              onClick={() => onDelete(budget.id)}
              className="p-1.5 hover:bg-red-400/10 rounded-lg transition-colors"
              title="Eliminar presupuesto"
            >
              <Icon name={iconsMap.delete} size={13} className="text-zinc-500 hover:text-red-400" />
            </button>
          )}
        </div>
      </div>

      {/* Amounts */}
      {editing ? (
        <div className="space-y-2">
          <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500">Nuevo límite mensual</p>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.01"
              value={newLimit}
              onChange={(e) => setNewLimit(e.target.value)}
              className="flex-1 px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 font-mono focus:outline-none focus:border-lime-400/60 transition-colors"
              placeholder="0.00"
              autoFocus
            />
            <button
              onClick={handleSave}
              className="px-3 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors"
            >
              OK
            </button>
            <button
              onClick={() => setEditing(false)}
              className="px-3 py-2 border border-zinc-700 text-zinc-400 text-xs rounded-lg hover:bg-zinc-800 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-0.5">Gastado</p>
            <p className={cn("text-xl font-bold font-mono tabular-nums",
              status === "exceeded" ? "text-red-400" :
              status === "warning"  ? "text-amber-400" : "text-zinc-100"
            )}>
              {fmt(budget.spent)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-0.5">Límite</p>
            <p className="text-base font-semibold font-mono tabular-nums text-zinc-400">
              {fmt(budget.monthly_limit)}
            </p>
          </div>
        </div>
      )}

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className={cn("h-full rounded-full transition-all duration-300", progressColor[status])}
            style={{ width: `${Math.min(pct, 100)}%` }}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-zinc-600 tabular-nums">{Math.round(pct)}% usado</span>
          <span className={cn("text-[10px] font-semibold font-mono tabular-nums",
            remaining >= 0 ? "text-zinc-400" : "text-red-400"
          )}>
            {remaining >= 0 ? `${fmt(remaining)} disponible` : `${fmt(Math.abs(remaining))} excedido`}
          </span>
        </div>
      </div>
    </div>
  );
}
