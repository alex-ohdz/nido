"use client";

import { useState, useEffect, useMemo } from "react";
import { Icon } from "@/components/ui";
import { iconsMap, fmtEURFull } from "@/lib";
import { cn } from "@/lib/utils";
import type { Transaction, Category, Account } from "../../types";

interface RepeatTransactionModalProps {
  isOpen:      boolean;
  transaction: Transaction | null;
  categories:  Category[];
  accounts:    Account[];
  onClose:     () => void;
  onSubmit:    (templateId: string, adjustment: number, adjustmentNote: string, date: string) => Promise<void>;
}

const inputClass =
  "w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 transition-colors";

const labelClass = "block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5";

function todayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function RepeatTransactionModal({
  isOpen, transaction, categories, accounts, onClose, onSubmit,
}: RepeatTransactionModalProps) {
  const [adjustment,     setAdjustment]     = useState("0");
  const [adjustmentNote, setAdjustmentNote] = useState("");
  const [date,           setDate]           = useState(todayStr());
  const [submitting,     setSubmitting]     = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAdjustment("0");
      setAdjustmentNote("");
      setDate(todayStr());
      setSubmitting(false);
    }
  }, [isOpen]);

  const cat  = useMemo(() => categories.find((c) => c.id === transaction?.category_id), [categories, transaction]);
  const acc  = useMemo(() => accounts.find((a) => a.id === transaction?.account_id),    [accounts, transaction]);

  const baseAmount = transaction?.amount ?? 0;
  const adj        = parseFloat(adjustment) || 0;
  const total      = baseAmount + adj;
  const hasAdj     = adj !== 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transaction || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit(transaction.id, adj, adjustmentNote, date);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || !transaction) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-sm mx-4">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Repetir este mes</h2>
            <p className="text-[10px] text-zinc-500 mt-0.5">Nueva instancia basada en la recurrente</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors">
            <Icon name={iconsMap.close} size={16} className="text-zinc-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">

          {/* Resumen de la plantilla */}
          <div className="flex items-center gap-3 p-3 bg-zinc-800/50 rounded-lg border border-zinc-700/50">
            {cat?.icon && (
              <div className="w-8 h-8 rounded-lg bg-zinc-700/50 flex items-center justify-center shrink-0">
                <Icon name={cat.icon} size={15} className="text-zinc-300" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-medium text-zinc-200 truncate">
                {transaction.description || cat?.name || "—"}
              </p>
              <p className="text-[10px] text-zinc-500 mt-0.5">{acc?.name || "—"}</p>
            </div>
            <div className="ml-auto text-right shrink-0">
              <p className={cn(
                "text-sm font-bold font-mono tabular-nums",
                transaction.type === "income" ? "text-lime-400" : "text-red-400"
              )}>
                {transaction.type === "income" ? "+" : "-"}{fmtEURFull(baseAmount)}
              </p>
              <p className="text-[10px] text-zinc-600 mt-0.5">base</p>
            </div>
          </div>

          {/* Ajuste */}
          <div>
            <label className={labelClass}>
              Ajuste (+/-) <span className="normal-case text-zinc-700">opcional</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={adjustment}
              onChange={(e) => setAdjustment(e.target.value)}
              className={inputClass}
              placeholder="0"
            />
            <p className="text-[10px] text-zinc-600 mt-1">
              Positivo para extras, negativo para deducciones
            </p>
          </div>

          {/* Total calculado */}
          <div className={cn(
            "flex items-center justify-between px-4 py-3 rounded-lg border transition-colors",
            hasAdj
              ? "bg-lime-400/5 border-lime-400/20"
              : "bg-zinc-800/30 border-zinc-700/40"
          )}>
            <span className={cn(
              "text-[10px] font-semibold tracking-widest uppercase",
              hasAdj ? "text-lime-400/70" : "text-zinc-600"
            )}>
              Total a registrar
            </span>
            <div className="text-right">
              <span className={cn(
                "text-lg font-bold font-mono tabular-nums",
                hasAdj ? "text-lime-400" : "text-zinc-300"
              )}>
                {transaction.type === "income" ? "+" : "-"}{fmtEURFull(Math.abs(total))}
              </span>
              {hasAdj && (
                <p className="text-[10px] text-zinc-500 mt-0.5">
                  {fmtEURFull(baseAmount)} {adj > 0 ? "+" : ""}{fmtEURFull(adj)}
                </p>
              )}
            </div>
          </div>

          {/* Fecha */}
          <div>
            <label className={labelClass}>Fecha</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          {/* Nota del ajuste */}
          {hasAdj && (
            <div>
              <label className={labelClass}>
                Motivo del ajuste <span className="normal-case text-zinc-700">opcional</span>
              </label>
              <input
                type="text"
                value={adjustmentNote}
                onChange={(e) => setAdjustmentNote(e.target.value)}
                className={inputClass}
                placeholder="p.ej. Horas extras junio"
              />
            </div>
          )}

          {/* Acciones */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-sm rounded-lg hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || total <= 0}
              className="flex-1 px-4 py-2.5 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-sm font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? "Registrando…" : `Registrar ${fmtEURFull(Math.abs(total))}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
