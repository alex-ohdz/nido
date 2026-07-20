"use client";

import { useCallback } from "react";
import { Icon, ConfirmDialog, AlertDialog } from "@/components/ui";
import { iconsMap, fmtEURFull } from "@/lib";
import { AccountsTable, AddAccountModal } from "@/features/finanzas/components";
import { useAccounts } from "@/features/finanzas/hooks/useAccounts";
import { useModalRoute } from "@/lib/useModalRoute";
import type { Account } from "@/features/finanzas/types";

type AccountInput = Parameters<ReturnType<typeof useAccounts>["handleAddAccount"]>[0];

export default function FinanzasCuentasPage() {
  const {
    loading, accounts, totalBalance, activeCount,
    editingAccount, openAccountModal, closeAccountModal,
    handleAddAccount, handleEditAccount, handleDeleteAccount, handleRecalculateBalance,
    accountConfirm, recalcConfirm, alertDialog,
    confirmDeleteAccount, confirmRecalculateBalance,
    closeAccountConfirm, closeRecalcConfirm, closeAlert,
  } = useAccounts();

  const accountRoute = useModalRoute("nueva-cuenta");

  const openAccount = useCallback((acct?: Account) => {
    openAccountModal(acct);
    accountRoute.open(acct ? { id: acct.id } : undefined);
  }, [openAccountModal, accountRoute]);

  const closeAccount = useCallback(() => {
    closeAccountModal();
    accountRoute.close();
  }, [closeAccountModal, accountRoute]);

  const onAccountSubmit = useCallback(async (data: AccountInput) => {
    await (editingAccount ? handleEditAccount(data) : handleAddAccount(data));
    closeAccount();
  }, [editingAccount, handleEditAccount, handleAddAccount, closeAccount]);

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Cuentas</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Gestión de cuentas</p>
        </div>
        <button
          onClick={() => openAccount()}
          className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors duration-150"
        >
          <Icon name={iconsMap.add} size={14} />
          Nueva cuenta
        </button>
      </div>

      <div className="grid grid-cols-2 gap-px bg-zinc-800/40 rounded-xl overflow-hidden">
        <div className="bg-zinc-900 px-5 py-4">
          <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Saldo total</p>
          <p className="text-2xl font-bold font-mono text-zinc-100 tabular-nums">{fmtEURFull(totalBalance)}</p>
          <p className="text-[10px] text-zinc-600 mt-1">Suma de todas las cuentas</p>
        </div>
        <div className="bg-zinc-900 px-5 py-4">
          <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Cuentas activas</p>
          <p className="text-2xl font-bold font-mono text-lime-400 tabular-nums">{activeCount}</p>
          <p className="text-[10px] text-zinc-600 mt-1">De {accounts.length} en total</p>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800/60">
          <p className="text-xs font-semibold text-zinc-100">Lista de cuentas</p>
          <p className="text-[10px] text-zinc-500 mt-0.5">Todas tus cuentas y sus saldos actuales</p>
        </div>
        {loading ? (
          <div className="space-y-px">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-14 bg-zinc-800/30 animate-pulse" />
            ))}
          </div>
        ) : accounts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 gap-2">
            <p className="text-xs text-zinc-500">No tienes cuentas todavía.</p>
            <button onClick={() => openAccount()} className="text-xs text-lime-400 hover:text-lime-300 transition-colors">
              Crear primera cuenta →
            </button>
          </div>
        ) : (
          <AccountsTable accounts={accounts} onEdit={openAccount} onDelete={handleDeleteAccount} onRecalculate={handleRecalculateBalance} />
        )}
      </div>

      {/* Modals */}
      <AddAccountModal
        isOpen={accountRoute.isOpen}
        onClose={closeAccount}
        onSubmit={onAccountSubmit}
        initialData={editingAccount}
      />

      {/* Dialogs */}
      <ConfirmDialog
        isOpen={accountConfirm.isOpen}
        onClose={closeAccountConfirm}
        onConfirm={confirmDeleteAccount}
        title="Eliminar cuenta"
        message={`Cuenta: ${accountConfirm.accountName}\nSaldo: ${fmtEURFull(accountConfirm.accountBalance)}\n\nSe eliminará junto con todas sus transacciones. Esta acción es irreversible.`}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        type="danger"
      />
      <ConfirmDialog
        isOpen={recalcConfirm.isOpen}
        onClose={closeRecalcConfirm}
        onConfirm={confirmRecalculateBalance}
        title="Reconciliar saldo"
        message={`Cuenta: ${recalcConfirm.accountName}\nSaldo actual: ${fmtEURFull(recalcConfirm.accountBalance)}\n\nEsto recalcula el saldo solo a partir de sus transacciones completadas (ingresos − gastos). Si al crear esta cuenta le diste un saldo inicial sin registrarlo como transacción, ese importe se perderá.`}
        confirmText="Recalcular"
        cancelText="Cancelar"
        type="warning"
      />
      <AlertDialog
        isOpen={alertDialog.isOpen}
        onClose={closeAlert}
        title={alertDialog.title}
        message={alertDialog.message}
        type={alertDialog.type}
      />
    </div>
  );
}
