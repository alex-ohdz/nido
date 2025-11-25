"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { Account } from "../types";

interface AccountsTableProps {
  accounts: Account[];
  onEdit: (account: Account) => void;
  onDelete: (accountId: string) => void;
}

const accountTypeIcons = {
  bank: iconsMap.finance,
  cash: iconsMap.receipt,
  savings: iconsMap.savings,
  credit_card: iconsMap.creditCard,
  wallet: iconsMap.other,
};

export function AccountsTable({ accounts, onEdit, onDelete }: AccountsTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700">
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Nombre
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Tipo
            </th>
            <th className="text-right py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Saldo
            </th>
            <th className="text-center py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Estado
            </th>
            <th className="text-center py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((account) => (
            <tr
              key={account.id}
              className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <td className="py-4 px-4">
                <div className="font-medium text-slate-900 dark:text-slate-100">
                  {account.name}
                </div>
              </td>
              <td className="py-4 px-4">
                <div className="flex items-center gap-2">
                  <Icon
                    name={accountTypeIcons[account.type]}
                    size={18}
                    className="text-slate-600 dark:text-slate-400"
                  />
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    {account.type}
                  </span>
                </div>
              </td>
              <td className="py-4 px-4 text-right">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(account.current_balance)}
                </span>
              </td>
              <td className="py-4 px-4 text-center">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    account.status === "active"
                      ? "bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {account.status === "active" ? "Activa" : "Inactiva"}
                </span>
              </td>
              <td className="py-4 px-4">
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => onEdit(account)}
                    className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Icon
                      name={iconsMap.edit}
                      size={18}
                      className="text-slate-600 dark:text-slate-400"
                    />
                  </button>
                  <button
                    onClick={() => onDelete(account.id)}
                    className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                    title="Eliminar"
                  >
                    <Icon
                      name={iconsMap.delete}
                      size={18}
                      className="text-red-600 dark:text-red-400"
                    />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
