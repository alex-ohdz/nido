"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { Transaction, Category, Account } from "../types";

interface TransactionsTableProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  filters: {
    month: string;
    category: string;
    person: string;
    searchText: string;
  };
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transactionId: string) => void;
}

export function TransactionsTable({
  transactions,
  categories,
  accounts,
  filters,
  onEdit,
  onDelete,
}: TransactionsTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Filtrar transacciones
  const filteredTransactions = transactions.filter((tx) => {
    // Filtro por mes
    if (filters.month !== "all") {
      const txMonth = new Date(tx.date).getMonth();
      if (txMonth !== parseInt(filters.month)) return false;
    }

    // Filtro por categoría
    if (filters.category !== "all" && tx.category_id !== filters.category) {
      return false;
    }

    // Filtro por persona
    if (filters.person !== "all" && tx.person_id !== filters.person) {
      return false;
    }

    // Filtro por texto de búsqueda
    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase();
      const category = categories.find((c) => c.id === tx.category_id);
      const account = accounts.find((a) => a.id === tx.account_id);
      
      const matchesSearch =
        category?.name.toLowerCase().includes(searchLower) ||
        account?.name.toLowerCase().includes(searchLower) ||
        tx.note?.toLowerCase().includes(searchLower);

      if (!matchesSearch) return false;
    }

    return true;
  });

  // Ordenar transacciones: salarios recurrentes primero, luego por fecha
  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    const aIsRecurringSalary = a.note?.includes("[RECURRING_SALARY]") ?? false;
    const bIsRecurringSalary = b.note?.includes("[RECURRING_SALARY]") ?? false;
    
    // Si uno es salario recurrente y el otro no, el salario va primero
    if (aIsRecurringSalary && !bIsRecurringSalary) return -1;
    if (!aIsRecurringSalary && bIsRecurringSalary) return 1;
    
    // Si ambos son o no son salarios recurrentes, ordenar por fecha (más reciente primero)
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700">
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Fecha
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Cuenta
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Persona
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Categoría
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Tipo
            </th>
            <th className="text-right py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Monto
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Nota
            </th>
            {(onEdit || onDelete) && (
              <th className="text-center py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
                Acciones
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {sortedTransactions.length === 0 ? (
            <tr>
              <td colSpan={onEdit || onDelete ? 8 : 7} className="py-8 text-center text-slate-500 dark:text-slate-400">
                No se encontraron transacciones
              </td>
            </tr>
          ) : (
            sortedTransactions.map((tx) => {
              const category = categories.find((c) => c.id === tx.category_id);
              const account = accounts.find((a) => a.id === tx.account_id);
              const isRecurringSalary = tx.note?.includes("[RECURRING_SALARY]") ?? false;

              return (
                <tr
                  key={tx.id}
                  className={`border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                    isRecurringSalary ? "bg-blue-50/50 dark:bg-blue-900/10" : ""
                  }`}
                >
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      {isRecurringSalary && (
                        <Icon 
                          name={iconsMap.repeat} 
                          size={16} 
                          className="text-blue-600 dark:text-blue-400"
                        />
                      )}
                      <span className="text-sm text-slate-900 dark:text-slate-100">
                        {formatDate(tx.date)}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-900 dark:text-slate-100">
                    {account?.name}
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {tx.person_id || "-"}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-900 dark:text-slate-100">
                    {category?.name}
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        tx.type === "income"
                          ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400"
                          : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
                      }`}
                    >
                      {tx.type === "income" ? "Ingreso" : "Gasto"}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span
                      className={`font-semibold ${
                        tx.type === "income"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatCurrency(tx.amount)}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-600 dark:text-slate-400">
                    {tx.note?.replace("[RECURRING_SALARY]", "").trim() || "-"}
                  </td>
                  {(onEdit || onDelete) && (
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center gap-2">
                        {onEdit && (
                          <button
                            onClick={() => onEdit(tx)}
                            className="p-1.5 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors"
                            title="Editar transacción"
                          >
                            <Icon name={iconsMap.edit} size={18} />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(tx.id)}
                            className="p-1.5 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                            title="Eliminar transacción"
                          >
                            <Icon name={iconsMap.delete} size={18} />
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
