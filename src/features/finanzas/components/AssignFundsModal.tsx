"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { SavingsGoal } from "../types";

interface AssignFundsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (goalId: string, amount: number) => void;
  goal: SavingsGoal | null;
  availableBalance: number;
}

export function AssignFundsModal({
  isOpen,
  onClose,
  onSubmit,
  goal,
  availableBalance,
}: AssignFundsModalProps) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    if (isOpen) {
      setAmount("");
      setError("");
    }
  }, [isOpen]);

  if (!isOpen || !goal) return null;

  const remaining = goal.target - goal.accumulated;
  const maxAmount = Math.min(availableBalance, remaining);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);

    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      setError("Ingresa una cantidad válida");
      return;
    }

    if (numAmount > availableBalance) {
      setError("Saldo insuficiente en la hucha");
      return;
    }

    if (numAmount > remaining) {
      setError(`El máximo necesario es ${formatCurrency(remaining)}`);
      return;
    }

    onSubmit(goal.id, numAmount);
    onClose();
  };

  const setQuickAmount = (percentage: number) => {
    const quickAmount = (maxAmount * percentage) / 100;
    setAmount(quickAmount.toFixed(2));
    setError("");
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg max-w-md w-full p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Asignar Fondos</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
          >
            <Icon name={iconsMap.close} size={24} className="text-slate-600 dark:text-slate-400" />
          </button>
        </div>

        {/* Goal info */}
        <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{goal.name}</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-500 dark:text-slate-400">Acumulado</p>
              <p className="font-semibold text-slate-900 dark:text-white">
                {formatCurrency(goal.accumulated)}
              </p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400">Falta</p>
              <p className="font-semibold text-orange-600 dark:text-orange-400">
                {formatCurrency(remaining)}
              </p>
            </div>
          </div>
        </div>

        {/* Available balance */}
        <div className="mb-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Saldo disponible:{" "}
            <span className="font-semibold text-green-600 dark:text-green-400">
              {formatCurrency(availableBalance)}
            </span>
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Cantidad a asignar
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">€</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError("");
                }}
                step="0.01"
                placeholder="0.00"
                className="w-full pl-8 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
          </div>

          {/* Quick amounts */}
          <div className="mb-6">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Asignación rápida
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[25, 50, 75, 100].map((percentage) => (
                <button
                  key={percentage}
                  type="button"
                  onClick={() => setQuickAmount(percentage)}
                  className="py-2 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-lg text-sm font-medium text-slate-900 dark:text-white transition-colors"
                >
                  {percentage}%
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-slate-300 dark:border-slate-600 rounded-lg font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium text-white transition-colors"
            >
              Asignar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
