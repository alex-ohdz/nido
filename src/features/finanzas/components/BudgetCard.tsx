"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { Budget, Category } from "../types";

interface BudgetCardProps {
  budget: Budget;
  category?: Category;
  onUpdateLimit: (budgetId: string, newLimit: number) => void;
}

export function BudgetCard({ budget, category, onUpdateLimit }: BudgetCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newLimit, setNewLimit] = useState(budget.monthly_limit.toString());

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const percentage = budget.monthly_limit > 0 ? (budget.spent / budget.monthly_limit) * 100 : 0;
  const remaining = budget.monthly_limit - budget.spent;

  const handleSave = () => {
    const limit = parseFloat(newLimit);
    if (!isNaN(limit) && limit >= 0) {
      onUpdateLimit(budget.id, limit);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setNewLimit(budget.monthly_limit.toString());
    setIsEditing(false);
  };

  const getStatusColor = () => {
    switch (budget.status) {
      case "exceeded":
        return "border-red-500 dark:border-red-500";
      case "warning":
        return "border-amber-500 dark:border-amber-500";
      default:
        return "border-slate-200 dark:border-slate-700";
    }
  };

  const getProgressColor = () => {
    if (percentage >= 100) return "bg-red-500";
    if (percentage >= 75) return "bg-amber-500";
    return "bg-emerald-500";
  };

  return (
    <div
      className={`bg-slate-50 dark:bg-slate-800/50 rounded-xl border-2 ${getStatusColor()} p-6 transition-colors`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {category?.icon && (
            <div className="p-2 bg-slate-200 dark:bg-slate-700 rounded-lg">
              <Icon
                name={category.icon}
                size={24}
                className="text-slate-700 dark:text-slate-300"
              />
            </div>
          )}
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white text-lg">
              {category?.name || "Categoría"}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {new Date(budget.month).toLocaleDateString("es-ES", {
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          title={isEditing ? "Cancelar" : "Editar límite"}
        >
          <Icon
            name={isEditing ? iconsMap.close : iconsMap.edit}
            size={18}
            className="text-slate-600 dark:text-slate-400"
          />
        </button>
      </div>

      {/* Límite editable */}
      <div className="mb-4">
        {isEditing ? (
          <div className="space-y-2">
            <label className="block text-xs text-slate-600 dark:text-slate-400">
              Límite mensual
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.01"
                value={newLimit}
                onChange={(e) => setNewLimit(e.target.value)}
                className="flex-1 px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="0.00"
              />
              <button
                onClick={handleSave}
                className="px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm transition-colors"
              >
                Guardar
              </button>
              <button
                onClick={handleCancel}
                className="px-3 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Límite</div>
              <div className="text-2xl font-semibold text-slate-900 dark:text-white">
                {formatCurrency(budget.monthly_limit)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-600 dark:text-slate-400">Gastado</div>
              <div
                className={`text-xl font-semibold ${
                  budget.status === "exceeded"
                    ? "text-red-600 dark:text-red-400"
                    : budget.status === "warning"
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {formatCurrency(budget.spent)}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Barra de progreso */}
      <div className="space-y-2">
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full ${getProgressColor()} transition-all duration-300`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-slate-400">
            {Math.round(percentage)}% usado
          </span>
          <span
            className={`font-medium ${
              remaining >= 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {remaining >= 0 ? "Quedan " : "Exceso "}
            {formatCurrency(Math.abs(remaining))}
          </span>
        </div>
      </div>
    </div>
  );
}
