"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { cn } from "@/lib/utils";
import type { Transaction, Category, Account, Person } from "../../types";

interface TransactionsTableProps {
  transactions: Transaction[]; // current page, already filtered+sorted server-side
  categories: Category[];
  accounts: Account[];
  persons: Person[];
  page: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onEdit?:            (transaction: Transaction) => void;
  onDelete?:          (transaction: Transaction) => void;
  onBulkDelete?:      (transactionIds: string[]) => void;
  onRepeat?:          (transaction: Transaction) => void;
  onToggleRecurring?: (transaction: Transaction) => void;
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

function fmtDate(dateStr: string) {
  const [y, mo, d] = dateStr.slice(0, 10).split("-").map(Number);
  return new Date(y, mo - 1, d).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
}

export function TransactionsTable({
  transactions, categories, accounts, persons, page, totalPages, totalCount, onPageChange,
  onEdit, onDelete, onBulkDelete, onRepeat, onToggleRecurring,
}: TransactionsTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const hasActions = onEdit || onDelete || onRepeat || onToggleRecurring;
  const allSelected = transactions.length > 0 && transactions.every((tx) => selected.has(tx.id));
  const pageStart = (page - 1) * transactions.length; // display-only; exact count comes from totalCount

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allSelected) transactions.forEach((tx) => next.delete(tx.id));
      else transactions.forEach((tx) => next.add(tx.id));
      return next;
    });
  };

  const handleBulkDelete = () => {
    onBulkDelete?.(Array.from(selected));
    setSelected(new Set());
  };

  return (
    <div className="overflow-x-auto">
      {onBulkDelete && selected.size > 0 && (
        <div className="flex items-center gap-3 px-5 py-2.5 bg-zinc-800/60 border-b border-zinc-800/60">
          <span className="text-xs font-medium text-zinc-300">
            {selected.size} seleccionada{selected.size !== 1 ? "s" : ""}
          </span>
          <button
            onClick={handleBulkDelete}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-red-400/10 hover:bg-red-400/20 text-red-400 text-[11px] font-semibold rounded-md transition-colors"
          >
            <Icon name={iconsMap.delete} size={11} />
            Eliminar
          </button>
          <button
            onClick={() => setSelected(new Set())}
            className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            Cancelar
          </button>
        </div>
      )}
      <table className="w-full">
        <thead>
          <tr className="border-b border-zinc-800/60">
            {onBulkDelete && (
              <th className="py-3 pl-5 pr-2 w-8">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Seleccionar todas"
                  className="size-3.5 rounded border-zinc-600 bg-zinc-800 accent-lime-400"
                />
              </th>
            )}
            {["Fecha", "Descripción", "Cuenta", "Persona", "Tipo", "Monto"].map((h, i) => (
              <th
                key={h}
                className={cn(
                  "py-3 px-5 text-[10px] font-semibold tracking-widest uppercase text-zinc-500",
                  i >= 4 ? "text-right" : "text-left"
                )}
              >
                {h}
              </th>
            ))}
            {hasActions && <th className="py-3 px-5" />}
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr>
              <td
                colSpan={(hasActions ? 7 : 6) + (onBulkDelete ? 1 : 0)}
                className="py-12 text-center text-xs text-zinc-600"
              >
                No se encontraron transacciones con los filtros aplicados
              </td>
            </tr>
          ) : (
            transactions.map((tx) => {
              const cat        = categories.find((c) => c.id === tx.category_id);
              const acc        = accounts.find((a) => a.id === tx.account_id);
              const pers       = persons.find((p) => p.id === tx.person_id);
              const isRecurring = tx.is_recurring || tx.note?.includes("[RECURRING_SALARY]");
              const note        = tx.note?.replace("[RECURRING_SALARY]", "").trim();

              return (
                <tr
                  key={tx.id}
                  className="border-b border-zinc-800/40 last:border-0 hover:bg-zinc-800/30 transition-colors duration-100"
                >
                  {onBulkDelete && (
                    <td className="py-3 pl-5 pr-2">
                      <input
                        type="checkbox"
                        checked={selected.has(tx.id)}
                        onChange={() => toggleOne(tx.id)}
                        aria-label={`Seleccionar ${tx.description || "transacción"}`}
                        className="size-3.5 rounded border-zinc-600 bg-zinc-800 accent-lime-400"
                      />
                    </td>
                  )}
                  {/* Fecha */}
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-1.5">
                      {isRecurring && (
                        <Icon name={iconsMap.repeat} size={11} className="text-lime-400 shrink-0" />
                      )}
                      <span className="text-xs text-zinc-400 tabular-nums">{fmtDate(tx.date)}</span>
                    </div>
                  </td>

                  {/* Descripción */}
                  <td className="py-3 px-5 max-w-[200px]">
                    <p className="text-xs font-medium text-zinc-200 truncate">
                      {tx.description || cat?.name || "—"}
                    </p>
                    {note && (
                      <p className="text-[10px] text-zinc-600 truncate mt-0.5">{note}</p>
                    )}
                  </td>

                  {/* Cuenta */}
                  <td className="py-3 px-5">
                    <span className="text-xs text-zinc-400">{acc?.name || "—"}</span>
                  </td>

                  {/* Persona */}
                  <td className="py-3 px-5">
                    {pers ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-zinc-800 text-zinc-400">
                        {pers.name}
                      </span>
                    ) : (
                      <span className="text-xs text-zinc-700">—</span>
                    )}
                  </td>

                  {/* Tipo */}
                  <td className="py-3 px-5 text-right">
                    <span className={cn(
                      "inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold",
                      tx.type === "income"
                        ? "bg-lime-400/10 text-lime-400"
                        : "bg-red-400/10 text-red-400"
                    )}>
                      {tx.type === "income" ? "Ingreso" : "Gasto"}
                    </span>
                  </td>

                  {/* Monto */}
                  <td className="py-3 px-5 text-right">
                    <span className={cn(
                      "text-sm font-bold font-mono tabular-nums",
                      tx.type === "income" ? "text-lime-400" : "text-red-400"
                    )}>
                      {tx.type === "income" ? "+" : "-"}{fmt(Math.abs(tx.amount))}
                    </span>
                  </td>

                  {/* Acciones */}
                  {hasActions && (
                    <td className="py-3 px-5">
                      <div className="flex items-center justify-end gap-1">
                        {onRepeat && isRecurring && (
                          <button
                            onClick={() => onRepeat(tx)}
                            className="flex items-center gap-1 px-2 py-1 bg-lime-400/10 hover:bg-lime-400/20 text-lime-400 text-[10px] font-semibold rounded-md transition-colors"
                            title="Repetir este mes"
                          >
                            <Icon name={iconsMap.repeat} size={10} />
                            Repetir
                          </button>
                        )}
                        {onToggleRecurring && !isRecurring && (
                          <button
                            onClick={() => onToggleRecurring(tx)}
                            className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
                            title="Marcar como recurrente"
                          >
                            <Icon name={iconsMap.repeat} size={13} className="text-zinc-600 hover:text-lime-400" />
                          </button>
                        )}
                        {onEdit && (
                          <button
                            onClick={() => onEdit(tx)}
                            className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Icon name={iconsMap.edit} size={13} className="text-zinc-500 hover:text-zinc-300" />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(tx)}
                            className="p-1.5 hover:bg-red-400/10 rounded-lg transition-colors"
                            title="Eliminar"
                          >
                            <Icon name={iconsMap.delete} size={13} className="text-zinc-500 hover:text-red-400" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-800/60">
          <p className="text-[11px] text-zinc-500">
            {pageStart + 1}–{pageStart + transactions.length} de {totalCount}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg hover:bg-zinc-800 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              aria-label="Página anterior"
            >
              <Icon name={iconsMap.chevronLeft} size={14} className="text-zinc-400" />
            </button>
            <span className="text-[11px] text-zinc-500 tabular-nums">{page} / {totalPages}</span>
            <button
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg hover:bg-zinc-800 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              aria-label="Página siguiente"
            >
              <Icon name={iconsMap.chevronRight} size={14} className="text-zinc-400" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
