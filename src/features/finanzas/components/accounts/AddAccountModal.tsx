"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { Account } from "../../types";

interface AddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (account: Omit<Account, "id" | "created_at" | "updated_at" | "user_id" | "household_id">) => void;
  initialData?: Account;
}

const inputClass =
  "w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 transition-colors";

const labelClass = "block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5";

export function AddAccountModal({ isOpen, onClose, onSubmit, initialData }: AddAccountModalProps) {
  const [name, setName]                   = useState("");
  const [type, setType]                   = useState<Account["type"]>("bank");
  const [currentBalance, setCurrentBalance] = useState("");
  const [status, setStatus]               = useState<Account["status"]>("active");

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
    onSubmit({ name, type, current_balance: parseFloat(currentBalance), status });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-md mx-4">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              {initialData ? "Editar cuenta" : "Nueva cuenta"}
            </h2>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              {initialData ? "Modifica los datos de la cuenta" : "Añade una nueva cuenta a tu perfil"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <Icon name={iconsMap.close} size={16} className="text-zinc-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">

          <div>
            <label className={labelClass}>Nombre de la cuenta</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputClass}
              placeholder="Ej: BBVA Personal"
            />
          </div>

          <div>
            <label className={labelClass}>Tipo</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as Account["type"])}
              className={inputClass}
            >
              <option value="bank">Cuenta Bancaria</option>
              <option value="cash">Efectivo</option>
              <option value="savings">Ahorro</option>
              <option value="credit_card">Tarjeta de Crédito</option>
              <option value="wallet">Monedero Digital</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Saldo actual (€)</label>
            <input
              type="number"
              step="0.01"
              value={currentBalance}
              onChange={(e) => setCurrentBalance(e.target.value)}
              required
              className={inputClass}
              placeholder="0.00"
            />
          </div>

          <div>
            <label className={labelClass}>Estado</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Account["status"])}
              className={inputClass}
            >
              <option value="active">Activa</option>
              <option value="inactive">Inactiva</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-sm rounded-lg hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-sm font-semibold rounded-lg transition-colors"
            >
              {initialData ? "Guardar cambios" : "Añadir cuenta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
