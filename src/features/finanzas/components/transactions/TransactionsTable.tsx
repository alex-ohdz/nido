"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { cn } from "@/lib/utils";
import type { Transaction, Category, Account, Person } from "../../types";

interface TransactionsTableProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  persons: Person[];
  filters: { month: string; category: string; person: string; searchText: string };
  onEdit?:            (transaction: Transaction) => void;
  onDelete?:          (transactionId: string) => void;
  onRepeat?:          (transaction: Transaction) => void;
  onToggleRecurring?: (transactionId: string) => void;
}

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

function fmtDate(dateStr: string) {
  const [y, mo, d] = dateStr.slice(0, 10).split("-").map(Number);
  return new Date(y, mo - 1, d).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
}

export function TransactionsTable({
  transactions, categories, accounts, persons, filters,
  onEdit, onDelete, onRepeat, onToggleRecurring,
}: TransactionsTableProps) {
  const filtered = transactions.filter((tx) => {
    if (filters.month !== "all") {
      const mo = parseInt(tx.date.slice(5, 7)) - 1;
      if (mo !== parseInt(filters.month)) return false;
    }
    if (filters.category !== "all" && tx.category_id !== filters.category) return false;
    if (filters.person !== "all" && tx.person_id !== filters.person) return false;
    if (filters.searchText) {
      const q = filters.searchText.toLowerCase();
      const cat  = categories.find((c) => c.id === tx.category_id);
      const acc  = accounts.find((a) => a.id === tx.account_id);
      if (
        !cat?.name.toLowerCase().includes(q) &&
        !acc?.name.toLowerCase().includes(q) &&
        !tx.description?.toLowerCase().includes(q) &&
        !tx.note?.toLowerCase().includes(q)
      ) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const aRec = a.is_recurring || a.note?.includes("[RECURRING_SALARY]") ? 1 : 0;
    const bRec = b.is_recurring || b.note?.includes("[RECURRING_SALARY]") ? 1 : 0;
    if (aRec !== bRec) return bRec - aRec;
    return b.date.localeCompare(a.date);
  });

  const hasActions = onEdit || onDelete || onRepeat || onToggleRecurring;

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-zinc-800/60">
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
          {sorted.length === 0 ? (
            <tr>
              <td
                colSpan={hasActions ? 7 : 6}
                className="py-12 text-center text-xs text-zinc-600"
              >
                No se encontraron transacciones con los filtros aplicados
              </td>
            </tr>
          ) : (
            sorted.map((tx) => {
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
                            onClick={() => onToggleRecurring(tx.id)}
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
                            onClick={() => onDelete(tx.id)}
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
    </div>
  );
}
