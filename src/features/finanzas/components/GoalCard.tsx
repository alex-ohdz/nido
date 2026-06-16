"use client";

import { useState, useEffect, useRef } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { cn } from "@/lib/utils";
import type { SavingsGoal } from "../types";

interface GoalCardProps {
  goal: SavingsGoal;
  onAssignFunds: (goalId: string) => void;
  onToggleComplete: (goalId: string) => void;
  onEdit: (goal: SavingsGoal) => void;
  onDelete: (goalId: string) => void;
  onTogglePin?: (goalId: string) => void;
  canPin?: boolean;
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

function fmtDate(d: string) {
  const [y, mo, day] = d.split("-").map(Number);
  return new Date(y, mo - 1, day).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
}

const priorityDot: Record<SavingsGoal["priority"], string> = {
  high: "bg-red-400", medium: "bg-amber-400", low: "bg-zinc-500",
};

export function GoalCard({
  goal, onAssignFunds, onToggleComplete, onEdit, onDelete,
  onTogglePin, canPin = true,
}: GoalCardProps) {
  const isPinned  = goal.pinned;
  const hasTarget = goal.target != null && goal.target > 0;
  const pct       = hasTarget ? Math.min((goal.accumulated / goal.target!) * 100, 100) : 0;
  const remaining = hasTarget ? goal.target! - goal.accumulated : null;
  const done      = goal.completed || (hasTarget && pct >= 100);

  const [menuOpen,       setMenuOpen]       = useState(false);
  const [confirmDelete,  setConfirmDelete]  = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  return (
    <>
      <div className={cn(
        "bg-zinc-900 border rounded-xl p-5 flex flex-col gap-4 transition-colors",
        done ? "border-zinc-800/40 opacity-70" : "border-zinc-800/60"
      )}>

        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-zinc-800 shrink-0">
              <Icon
                name={goal.icon || "mdi:piggy-bank"}
                size={22}
                className={done ? "text-zinc-500" : "text-lime-400"}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", priorityDot[goal.priority])} />
                <p className="text-sm font-semibold text-zinc-100 truncate">{goal.name}</p>
              </div>
              {goal.description && (
                <p className="text-[10px] text-zinc-600 truncate mt-0.5">{goal.description}</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-0.5 shrink-0">
            {/* Pin */}
            {onTogglePin && (
              <button
                onClick={() => onTogglePin(goal.id)}
                disabled={!isPinned && !canPin}
                title={isPinned ? "Quitar del dashboard" : canPin ? "Fijar en dashboard" : "Máximo 5 fijados"}
                className={cn(
                  "p-1.5 rounded-lg transition-colors",
                  isPinned
                    ? "text-lime-400 hover:bg-lime-400/10"
                    : "text-zinc-500 hover:bg-zinc-700/60 disabled:opacity-30 disabled:cursor-not-allowed"
                )}
              >
                <Icon name="lucide:pin" size={15} className={isPinned ? "text-lime-400" : "text-zinc-500"} />
              </button>
            )}

            {/* Complete toggle */}
            <button
              onClick={() => onToggleComplete(goal.id)}
              className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
              title={done ? "Marcar como pendiente" : "Marcar como completado"}
            >
              <Icon
                name={done ? iconsMap.checkCircle : iconsMap.circle}
                size={15}
                className={done ? "text-lime-400" : "text-zinc-500"}
              />
            </button>

            {/* 3-dot menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
                title="Más opciones"
              >
                <Icon name="lucide:more-vertical" size={15} className="text-zinc-500" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-1 z-20 bg-zinc-800 border border-zinc-700/60 rounded-lg shadow-xl overflow-hidden min-w-[130px]">
                  <button
                    onClick={() => { setMenuOpen(false); onEdit(goal); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-zinc-300 hover:bg-zinc-700/60 transition-colors"
                  >
                    <Icon name={iconsMap.edit} size={14} className="text-zinc-500 shrink-0" />
                    Editar
                  </button>
                  <div className="h-px bg-zinc-700/60 mx-2" />
                  <button
                    onClick={() => { setMenuOpen(false); setConfirmDelete(true); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-red-400 hover:bg-red-400/10 transition-colors"
                  >
                    <Icon name={iconsMap.delete} size={14} className="text-red-400 shrink-0" />
                    Eliminar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Progress — only when there's a target */}
        {hasTarget && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-600">{Math.round(pct)}% completado</span>
              {done && <span className="text-[10px] font-semibold text-lime-400">Conseguido</span>}
            </div>
            <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all duration-500", done ? "bg-lime-400" : "bg-lime-400/70")}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        {/* Amounts */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-0.5">Acumulado</p>
            <p className="text-xl font-bold font-mono tabular-nums text-zinc-100">{fmt(goal.accumulated)}</p>
          </div>
          {hasTarget && (
            <div className="text-right">
              <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-0.5">Meta</p>
              <p className="text-base font-semibold font-mono tabular-nums text-zinc-400">{fmt(goal.target!)}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-zinc-800/60">
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-600">
            <Icon name={iconsMap.calendar} size={13} />
            <span>{goal.due_date ? fmtDate(goal.due_date) : "Sin fecha límite"}</span>
          </div>
          <button
            onClick={() => onAssignFunds(goal.id)}
            disabled={done}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-lime-400/10 hover:bg-lime-400/20 text-lime-400 text-xs font-semibold rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Icon name={iconsMap.add} size={13} />
            {remaining != null && remaining > 0 ? `Faltan ${fmt(remaining)}` : "Asignar"}
          </button>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-xs mx-4 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-400/10 rounded-lg">
                <Icon name={iconsMap.delete} size={18} className="text-red-400" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-zinc-100">Eliminar objetivo</h2>
                <p className="text-[10px] text-zinc-500 mt-0.5">Esta acción no se puede deshacer</p>
              </div>
            </div>
            <p className="text-xs text-zinc-400 mb-5">
              ¿Seguro que quieres eliminar{" "}
              <span className="text-zinc-200 font-semibold">"{goal.name}"</span>?
              Se perderán todos los fondos asignados a este objetivo.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-sm rounded-lg hover:bg-zinc-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => { setConfirmDelete(false); onDelete(goal.id); }}
                className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-400 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
