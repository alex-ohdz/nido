"use client";

import type { Account } from "../../types";

interface AccountsOverviewProps {
  accounts: Account[];
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

const typeLabel: Record<string, string> = {
  bank:        "Bancaria",
  cash:        "Efectivo",
  credit_card: "Tarjeta",
  wallet:      "Wallet",
  savings:     "Ahorro",
};

export function AccountsOverview({ accounts }: AccountsOverviewProps) {
  const total = accounts.reduce((s, a) => s + a.current_balance, 0);

  return (
    <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 border-b border-zinc-800/60 shrink-0 flex items-baseline justify-between">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500">Cuentas</p>
        <p className="text-xs font-bold font-mono text-zinc-100">{fmt(total)}</p>
      </div>

      {/* Scrollable list */}
      <div className="overflow-y-auto flex-1 min-h-0">
        {accounts.length === 0 ? (
          <div className="flex items-center justify-center h-20">
            <p className="text-xs text-zinc-600">Sin cuentas</p>
          </div>
        ) : (
          accounts.map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between gap-3 px-5 py-3 border-b border-zinc-800/40 last:border-0 hover:bg-zinc-800/30 transition-colors duration-100"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-200 truncate">{account.name}</p>
                <p className="text-[10px] text-zinc-600">{typeLabel[account.type] ?? account.type}</p>
              </div>
              <p className={`text-xs font-bold font-mono tabular-nums shrink-0 ${
                account.current_balance >= 0 ? "text-zinc-100" : "text-red-400"
              }`}>
                {fmt(account.current_balance)}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
