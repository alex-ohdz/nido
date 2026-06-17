"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { TransactionWithDetails } from "../../types";

interface Props {
  transactions: TransactionWithDetails[];
  month: string; // "2026-06"
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

function fmtDay(dateStr: string) {
  const [y, mo, d] = dateStr.split("-").map(Number);
  return new Date(y, mo - 1, d).toLocaleDateString("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

type Filter = "all" | "income" | "expense";

export function MonthTransactions({ transactions, month }: Props) {
  const [filter, setFilter] = useState<Filter>("all");

  const [y, mo] = month.split("-").map(Number);
  const monthName = new Date(y, mo - 1, 1).toLocaleDateString("es-ES", {
    month: "long",
    year: "numeric",
  });

  const filtered =
    filter === "all" ? transactions : transactions.filter((t) => t.type === filter);

  const groups = filtered.reduce<{ date: string; items: TransactionWithDetails[] }[]>(
    (acc, tx) => {
      const last = acc[acc.length - 1];
      if (last && last.date === tx.date) {
        last.items.push(tx);
      } else {
        acc.push({ date: tx.date, items: [tx] });
      }
      return acc;
    },
    []
  );

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800/60 shrink-0">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-3 capitalize">
          {monthName}
        </p>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <p className="text-[9px] uppercase tracking-widest text-zinc-600 mb-0.5">Ingresos</p>
            <p className="text-sm font-bold font-mono text-lime-400">+{fmt(totalIncome)}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-widest text-zinc-600 mb-0.5">Gastos</p>
            <p className="text-sm font-bold font-mono text-red-400">-{fmt(totalExpense)}</p>
          </div>
        </div>
        <div className="flex gap-0.5 bg-zinc-800/50 rounded-lg p-0.5">
          {(["all", "income", "expense"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "flex-1 text-[10px] py-1 rounded-md font-medium transition-colors duration-150",
                filter === f
                  ? "bg-zinc-700 text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-400"
              )}
            >
              {f === "all" ? "Todos" : f === "income" ? "Ingresos" : "Gastos"}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable list */}
      <div className="overflow-y-auto flex-1 min-h-0 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
        {groups.length === 0 ? (
          <div className="flex items-center justify-center h-28">
            <p className="text-xs text-zinc-600">Sin movimientos</p>
          </div>
        ) : (
          groups.map(({ date, items }) => (
            <div key={date}>
              <div className="px-4 py-1.5 bg-zinc-800/40 sticky top-0 z-10">
                <p className="text-[9px] font-semibold uppercase tracking-widest text-zinc-500 capitalize">
                  {fmtDay(date)}
                </p>
              </div>
              {items.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center gap-2.5 px-4 py-2.5 border-b border-zinc-800/40 last:border-0 hover:bg-zinc-800/30 transition-colors duration-100"
                >
                  <div
                    className={cn(
                      "w-1.5 h-1.5 rounded-full shrink-0",
                      tx.type === "income" ? "bg-lime-400" : "bg-red-400"
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-zinc-200 truncate leading-none mb-0.5">
                      {tx.description || tx.category?.name || "—"}
                    </p>
                    <p className="text-[10px] text-zinc-600 truncate">
                      {tx.category?.name}
                    </p>
                  </div>
                  <p
                    className={cn(
                      "text-xs font-bold font-mono tabular-nums shrink-0",
                      tx.type === "income" ? "text-lime-400" : "text-red-400"
                    )}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {fmt(Math.abs(tx.amount))}
                  </p>
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Footer count */}
      <div className="px-4 py-2.5 border-t border-zinc-800/60 shrink-0">
        <p className="text-[10px] text-zinc-600 text-center">
          {filtered.length} movimiento{filtered.length !== 1 ? "s" : ""}
        </p>
      </div>
    </div>
  );
}
