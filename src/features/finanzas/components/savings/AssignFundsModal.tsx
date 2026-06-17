"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { SavingsGoal, Account } from "../../types";

interface AssignFundsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (goalId: string, accountId: string, amount: number) => void;
  goal: SavingsGoal | null;
  accounts: Account[];
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

const inputClass =
  "w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 transition-colors";

export function AssignFundsModal({ isOpen, onClose, onSubmit, goal, accounts }: AssignFundsModalProps) {
  const [amount, setAmount]       = useState("");
  const [accountId, setAccountId] = useState("");
  const [error, setError]         = useState("");

  useEffect(() => {
    if (isOpen) {
      setAmount(""); setError("");
      const def = accounts.find((a) => a.type === "wallet" || a.type === "savings") || accounts[0];
      setAccountId(def?.id || "");
    }
  }, [isOpen, accounts]);

  if (!isOpen || !goal) return null;

  const selectedAccount = accounts.find((a) => a.id === accountId);
  const available  = selectedAccount?.current_balance ?? 0;
  const remaining  = goal.target != null ? goal.target - goal.accumulated : null;
  const maxAmount  = remaining != null ? Math.min(available, remaining) : available;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseFloat(amount);
    if (!amount || isNaN(n) || n <= 0) { setError("Ingresa una cantidad válida"); return; }
    if (n > available)  { setError(`Saldo insuficiente en ${selectedAccount?.name || "la cuenta"}`); return; }
    if (remaining != null && n > remaining) { setError(`El máximo necesario es ${fmt(remaining)}`); return; }
    onSubmit(goal.id, accountId, n);
    onClose();
  };

  const setQuick = (pct: number) => {
    setAmount((maxAmount * pct / 100).toFixed(2));
    setError("");
  };

  const pct = goal.target ? Math.min((goal.accumulated / goal.target) * 100, 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-sm mx-4">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Asignar fondos</h2>
            <p className="text-[10px] text-zinc-500 mt-0.5 truncate">{goal.name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors">
            <Icon name={iconsMap.close} size={16} className="text-zinc-500" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Goal progress snapshot */}
          <div className="bg-zinc-800/40 rounded-lg p-3 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-500">Acumulado</span>
              <span className="font-mono font-semibold text-zinc-200">
                {fmt(goal.accumulated)}{goal.target != null ? ` / ${fmt(goal.target)}` : ""}
              </span>
            </div>
            {goal.target != null && (
              <>
                <div className="h-1.5 bg-zinc-700 rounded-full overflow-hidden">
                  <div className="h-full bg-lime-400 rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex justify-between text-[10px] text-zinc-600">
                  <span>{Math.round(pct)}%</span>
                  {remaining != null && <span>Faltan {fmt(remaining)}</span>}
                </div>
              </>
            )}
          </div>

          {/* Cuenta origen */}
          <div>
            <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5">Cuenta origen</p>
            <select value={accountId} onChange={(e) => { setAccountId(e.target.value); setError(""); }}
              className={inputClass}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — {fmt(a.current_balance)}
                </option>
              ))}
            </select>
          </div>

          {/* Cantidad */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5">Cantidad a asignar</p>
              <input
                type="number" step="0.01" min="0.01" value={amount}
                onChange={(e) => { setAmount(e.target.value); setError(""); }}
                className={inputClass} placeholder="0.00" autoFocus
              />
              {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
            </div>

            {/* Accesos rápidos */}
            {maxAmount > 0 && (
              <div className="grid grid-cols-4 gap-1.5">
                {[25, 50, 75, 100].map((p) => (
                  <button key={p} type="button" onClick={() => setQuick(p)}
                    className="py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-300 rounded-lg transition-colors">
                    {p}%
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button type="button" onClick={onClose}
                className="flex-1 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-sm rounded-lg hover:bg-zinc-800 transition-colors">
                Cancelar
              </button>
              <button type="submit" disabled={!accountId}
                className="flex-1 px-4 py-2.5 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-sm font-semibold rounded-lg transition-colors disabled:opacity-40">
                Asignar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
