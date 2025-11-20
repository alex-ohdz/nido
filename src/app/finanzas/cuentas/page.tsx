"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AccountsTable, AddAccountModal } from "@/features/finanzas";
import { mockAccounts } from "@/features/finanzas/data";
import type { Account } from "@/features/finanzas/types";

export default function FinanzasCuentasPage() {
  const [accounts, setAccounts] = useState<Account[]>(mockAccounts);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | undefined>();

  const handleAddAccount = (newAccount: Omit<Account, "id" | "createdAt">) => {
    const account: Account = {
      id: String(Date.now()),
      ...newAccount,
      createdAt: new Date(),
    };
    setAccounts([...accounts, account]);
  };

  const handleEditAccount = (updatedAccount: Omit<Account, "id" | "createdAt">) => {
    if (editingAccount) {
      setAccounts(
        accounts.map((acc) =>
          acc.id === editingAccount.id ? { ...acc, ...updatedAccount } : acc
        )
      );
      setEditingAccount(undefined);
    }
  };

  const handleDeleteAccount = (accountId: string) => {
    setAccounts(accounts.filter((acc) => acc.id !== accountId));
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.currentBalance, 0);
  const activeAccounts = accounts.filter((acc) => acc.status === "active").length;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="grid gap-6 md:grid-cols-2 items-center">
        <div>
          <h1 className="text-4xl font-semibold tracking-wide">Cuentas</h1>
          <h4 className="text-lg text-gray-400">Gestión de cuentas y saldo</h4>
        </div>
        <div className="flex justify-end">
          <Button
            onClick={() => {
              setEditingAccount(undefined);
              setIsModalOpen(true);
            }}
            className="flex justify-center items-center gap-2 px-3 tracking-wide bg-sky-600 hover:bg-sky-700 text-slate-950 font-medium text-sm rounded-lg"
          >
            <Icon name={iconsMap.add} size={18} />
            <p>Añadir Cuenta</p>
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">
            Saldo Total
          </div>
          <div className="text-slate-500 dark:text-slate-400 text-xs mb-3">
            Suma de todas las cuentas activas
          </div>
          <div className="text-3xl font-semibold text-cyan-500">
            {formatCurrency(totalBalance)}
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">
            Cuentas Activas
          </div>
          <div className="text-slate-500 dark:text-slate-400 text-xs mb-3">
            Número de cuentas en uso
          </div>
          <div className="text-3xl font-semibold text-emerald-500">{activeAccounts}</div>
        </div>
      </div>

      {/* Accounts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Cuentas</CardTitle>
          <CardDescription>Todas tus cuentas y sus saldos actuales</CardDescription>
        </CardHeader>
        <CardContent>
          <AccountsTable
            accounts={accounts}
            onEdit={(account) => {
              setEditingAccount(account);
              setIsModalOpen(true);
            }}
            onDelete={handleDeleteAccount}
          />
        </CardContent>
      </Card>

      {/* Modal */}
      <AddAccountModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingAccount(undefined);
        }}
        onSubmit={editingAccount ? handleEditAccount : handleAddAccount}
        initialData={editingAccount}
      />
    </div>
  );
}
