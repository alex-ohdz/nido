"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { SavingsGoal } from "../types";

interface GoalCardProps {
  goal: SavingsGoal;
  isCompleted: boolean;
  onAssignFunds: (goalId: string) => void;
  onToggleComplete: (goalId: string) => void;
  onDelete: (goalId: string) => void;
}

export function GoalCard({
  goal,
  isCompleted,
  onAssignFunds,
  onToggleComplete,
  onDelete,
}: GoalCardProps) {
  const progress = (goal.accumulated / goal.target) * 100;
  const isFullyAchieved = progress >= 100;

  const priorityColors = {
    high: "border-red-500 dark:border-red-400",
    medium: "border-yellow-500 dark:border-yellow-400",
    low: "border-blue-500 dark:border-blue-400",
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  return (
    <div
      className={`relative bg-white dark:bg-slate-800 rounded-lg border-2 p-6 transition-all ${
        priorityColors[goal.priority]
      } ${isCompleted ? "opacity-60" : ""}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
            <Icon name={goal.icon} size={24} className="text-slate-700 dark:text-slate-300" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">{goal.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{goal.description}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onToggleComplete(goal.id)}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
            title={isCompleted ? "Marcar como pendiente" : "Marcar como completado"}
          >
            <Icon
              name={isCompleted ? iconsMap.checkCircle : iconsMap.circle}
              size={20}
              className={isCompleted ? "text-green-600" : "text-slate-400"}
            />
          </button>
          <button
            onClick={() => onDelete(goal.id)}
            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
            title="Eliminar objetivo"
          >
            <Icon name={iconsMap.trash} size={20} className="text-red-600" />
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-600 dark:text-slate-400">Progreso</span>
          <span className="font-semibold text-slate-900 dark:text-white">
            {Math.min(progress, 100).toFixed(1)}%
          </span>
        </div>
        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${
              isFullyAchieved
                ? "bg-green-500"
                : progress > 75
                ? "bg-blue-500"
                : progress > 50
                ? "bg-yellow-500"
                : "bg-orange-500"
            }`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>

      {/* Amounts */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Acumulado</p>
          <p className="text-lg font-bold text-green-600 dark:text-green-400">
            {formatCurrency(goal.accumulated)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400">Meta</p>
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            {formatCurrency(goal.target)}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Icon name={iconsMap.calendar} size={16} />
          <span>{goal.due_date || "Sin fecha"}</span>
        </div>
        <button
          onClick={() => onAssignFunds(goal.id)}
          disabled={isCompleted || isFullyAchieved}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
        >
          Asignar Fondos
        </button>
      </div>

      {/* Completed badge */}
      {isCompleted && (
        <div className="absolute top-2 right-2 bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded">
          Completado
        </div>
      )}
    </div>
  );
}
