"use client";

import { cn } from "@/lib/utils";
import type { TransactionWithDetails } from "../../types";

interface RecentTransactionsProps {
  transactions: TransactionWithDetails[];
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

const fmtDate = (d: string) => {
  const [y, mo, day] = d.split("-").map(Number);
  return new Date(y, mo - 1, day).toLocaleDateString("es-ES", { day: "2-digit", month: "short" });
};

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 border-b border-zinc-800/60 shrink-0">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500">
          Actividad reciente
        </p>
      </div>

      {/* Scrollable list */}
      <div className="overflow-y-auto flex-1 min-h-0">
        {transactions.length === 0 ? (
          <div className="flex items-center justify-center h-28">
            <p className="text-xs text-zinc-600">Sin transacciones registradas</p>
          </div>
        ) : (
          transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center gap-3 px-5 py-3 border-b border-zinc-800/40 last:border-0 hover:bg-zinc-800/30 transition-colors duration-100"
            >
              <div className={cn(
                "w-1.5 h-1.5 rounded-full shrink-0",
                tx.type === "income" ? "bg-lime-400" : "bg-red-400"
              )} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-zinc-200 truncate leading-none mb-0.5">
                  {tx.description || tx.category?.name || "—"}
                </p>
                <p className="text-[10px] text-zinc-600 truncate">
                  {tx.category?.name} · {fmtDate(tx.date)}
                </p>
              </div>
              <p className={cn(
                "text-xs font-bold font-mono tabular-nums shrink-0",
                tx.type === "income" ? "text-lime-400" : "text-red-400"
              )}>
                {tx.type === "income" ? "+" : "-"}{fmt(Math.abs(tx.amount))}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-2.5 border-t border-zinc-800/60 shrink-0">
        <p className="text-[10px] text-zinc-600 text-center">
          {transactions.length} registro{transactions.length !== 1 ? "s" : ""}
        </p>
      </div>
    </div>
  );
}
