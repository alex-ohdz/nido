"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { Account } from "../types";

interface AddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (account: Omit<Account, "id" | "created_at" | "updated_at" | "user_id">) => void;
  initialData?: Account;
}

export function AddAccountModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: AddAccountModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<"bank" | "cash" | "credit_card" | "wallet" | "savings">("bank");
  const [currentBalance, setCurrentBalance] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setType(initialData.type);
      setCurrentBalance(initialData.current_balance.toString());
      setStatus(initialData.status);
    } else {
      setName("");
      setType("bank");
      setCurrentBalance("");
      setStatus("active");
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      type,
      current_balance: parseFloat(currentBalance),
      status,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            {initialData ? "Editar Cuenta" : "Añadir Cuenta"}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <Icon name={iconsMap.close} size={24} className="text-slate-600 dark:text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Nombre de la cuenta
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Ej: Ivett - Sueldo"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Tipo de cuenta
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "bank" | "cash" | "credit_card" | "wallet" | "savings")}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="bank">Cuenta Bancaria</option>
              <option value="cash">Efectivo</option>
              <option value="savings">Ahorros</option>
              <option value="credit_card">Tarjeta de Crédito</option>
              <option value="wallet">Monedero Digital</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Saldo actual
            </label>
            <input
              type="number"
              step="0.01"
              value={currentBalance}
              onChange={(e) => setCurrentBalance(e.target.value)}
              required
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Estado
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "active" | "inactive")}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="active">Activa</option>
              <option value="inactive">Inactiva</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors"
            >
              {initialData ? "Guardar cambios" : "Añadir cuenta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
