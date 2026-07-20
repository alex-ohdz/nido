"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { cn, fmtEURFull } from "@/lib/utils";
import { AccountTypeLabels } from "../../types";
import type { Account } from "../../types";

interface AccountsTableProps {
  accounts: Account[];
  onEdit: (account: Account) => void;
  onDelete: (accountId: string) => void;
  onRecalculate: (accountId: string) => void;
}

const typeIcon: Record<string, string> = {
  bank:        iconsMap.finance,
  cash:        iconsMap.receipt,
  savings:     iconsMap.savings,
  credit_card: iconsMap.creditCard,
  wallet:      iconsMap.other,
};

export function AccountsTable({ accounts, onEdit, onDelete, onRecalculate }: AccountsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-zinc-800/60">
            <th className="text-left py-3 px-5 text-[10px] font-semibold tracking-widest uppercase text-zinc-500">
              Nombre
            </th>
            <th className="text-left py-3 px-5 text-[10px] font-semibold tracking-widest uppercase text-zinc-500">
              Tipo
            </th>
            <th className="text-right py-3 px-5 text-[10px] font-semibold tracking-widest uppercase text-zinc-500">
              Saldo
            </th>
            <th className="text-center py-3 px-5 text-[10px] font-semibold tracking-widest uppercase text-zinc-500">
              Estado
            </th>
            <th className="py-3 px-5" />
          </tr>
        </thead>
        <tbody>
          {accounts.map((account) => (
            <tr
              key={account.id}
              className="border-b border-zinc-800/40 last:border-0 hover:bg-zinc-800/30 transition-colors duration-100"
            >
              <td className="py-3.5 px-5">
                <p className="text-sm font-medium text-zinc-100">{account.name}</p>
              </td>
              <td className="py-3.5 px-5">
                <div className="flex items-center gap-2">
                  <Icon
                    name={typeIcon[account.type] ?? iconsMap.other}
                    size={14}
                    className="text-zinc-500 shrink-0"
                  />
                  <span className="text-xs text-zinc-400">
                    {AccountTypeLabels[account.type] ?? account.type}
                  </span>
                </div>
              </td>
              <td className="py-3.5 px-5 text-right">
                <span className={cn(
                  "text-sm font-bold font-mono tabular-nums",
                  account.current_balance >= 0 ? "text-zinc-100" : "text-red-400"
                )}>
                  {fmtEURFull(account.current_balance)}
                </span>
              </td>
              <td className="py-3.5 px-5 text-center">
                <span className={cn(
                  "inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide",
                  account.status === "active"
                    ? "bg-lime-400/10 text-lime-400"
                    : "bg-zinc-800 text-zinc-500"
                )}>
                  {account.status === "active" ? "Activa" : "Inactiva"}
                </span>
              </td>
              <td className="py-3.5 px-5">
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={() => onRecalculate(account.id)}
                    className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
                    title="Reconciliar saldo con transacciones"
                  >
                    <Icon name={iconsMap.refresh} size={14} className="text-zinc-500 hover:text-zinc-300" />
                  </button>
                  <button
                    onClick={() => onEdit(account)}
                    className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Icon name={iconsMap.edit} size={14} className="text-zinc-500 hover:text-zinc-300" />
                  </button>
                  <button
                    onClick={() => onDelete(account.id)}
                    className="p-1.5 hover:bg-red-400/10 rounded-lg transition-colors"
                    title="Eliminar"
                  >
                    <Icon name={iconsMap.delete} size={14} className="text-zinc-500 hover:text-red-400" />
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
