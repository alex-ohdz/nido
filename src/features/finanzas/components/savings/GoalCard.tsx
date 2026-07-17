"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { cn, fmtEUR, fmtLocalDate } from "@/lib/utils";
import type { SavingsGoal } from "../../types";

interface GoalCardProps {
  goal: SavingsGoal;
  onAssignFunds: (goalId: string) => void;
  onToggleComplete: (goalId: string) => void;
  onEdit: (goal: SavingsGoal) => void;
  onDelete: (goalId: string) => void;
  onTogglePin?: (goalId: string) => void;
  canPin?: boolean;
}

export function GoalCard({
  goal, onAssignFunds, onToggleComplete, onEdit, onDelete,
  onTogglePin, canPin = true,
}: GoalCardProps) {
  const hasTarget = goal.target != null && goal.target > 0;
  const pct       = hasTarget ? Math.min((goal.accumulated / goal.target!) * 100, 100) : 0;
  const remaining = hasTarget ? goal.target! - goal.accumulated : null;
  const done      = goal.completed || (hasTarget && pct >= 100);

  const [confirmDelete,  setConfirmDelete]  = useState(false);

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
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="text-sm font-semibold text-zinc-100 truncate">{goal.name}</p>
                {goal.es_familiar && (
                  <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-sky-400/10 text-sky-400 shrink-0">
                    Familiar
                  </span>
                )}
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
                title={goal.pinned ? "Quitar del dashboard" : canPin ? "Fijar en dashboard" : "Máximo 5 fijados"}
                className={cn(
                  "p-1.5 rounded-lg transition-colors",
                  goal.pinned
                    ? "text-lime-400 hover:bg-lime-400/10"
                    : canPin
                      ? "text-zinc-500 hover:bg-zinc-700/60"
                      : "text-zinc-700 cursor-pointer hover:bg-zinc-700/30"
                )}
              >
                <Icon name="lucide:pin" size={15} />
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

            {/* Edit */}
            <button
              onClick={() => onEdit(goal)}
              className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
              title="Editar"
            >
              <Icon name={iconsMap.edit} size={15} className="text-zinc-500" />
            </button>

            {/* Delete */}
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-1.5 hover:bg-red-400/10 rounded-lg transition-colors"
              title="Eliminar"
            >
              <Icon name={iconsMap.delete} size={15} className="text-zinc-500 hover:text-red-400" />
            </button>
          </div>
        </div>

        {/* Progress — always reserved, so cards without a target keep the same height */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-600">
              {hasTarget ? `${Math.round(pct)}% completado` : "Sin meta definida"}
            </span>
            {done && <span className="text-[10px] font-semibold text-lime-400">Conseguido</span>}
          </div>
          <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
            {hasTarget && (
              <div
                className={cn("h-full rounded-full transition-all duration-500", done ? "bg-lime-400" : "bg-lime-400/70")}
                style={{ width: `${pct}%` }}
              />
            )}
          </div>
        </div>

        {/* Amounts */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-0.5">Acumulado</p>
            <p className="text-xl font-bold font-mono tabular-nums text-zinc-100">{fmtEUR(goal.accumulated)}</p>
          </div>
          {hasTarget && (
            <div className="text-right">
              <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-0.5">Meta</p>
              <p className="text-base font-semibold font-mono tabular-nums text-zinc-400">{fmtEUR(goal.target!)}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-zinc-800/60">
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-600">
            <Icon name={iconsMap.calendar} size={13} />
            <span>{goal.due_date ? fmtLocalDate(goal.due_date, { day: "numeric", month: "short", year: "numeric" }) : "Sin fecha límite"}</span>
          </div>
          <button
            onClick={() => onAssignFunds(goal.id)}
            disabled={done}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-lime-400/10 hover:bg-lime-400/20 text-lime-400 text-xs font-semibold rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Icon name={iconsMap.add} size={13} />
            {remaining != null && remaining > 0 ? `Faltan ${fmtEUR(remaining)}` : "Asignar"}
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
              <h2 className="text-sm font-semibold text-zinc-100">Eliminar objetivo</h2>
            </div>
            <p className="text-xs text-zinc-400 mb-5">
              ¿Seguro que quieres eliminar{" "}
              <span className="text-zinc-200 font-semibold">&quot;{goal.name}&quot;</span>?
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
