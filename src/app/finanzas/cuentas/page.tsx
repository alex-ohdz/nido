"use client";

import { useState, useEffect } from "react";
import { Icon, ConfirmDialog, AlertDialog } from "@/components/ui";
import { iconsMap } from "@/lib";
import { AccountsTable, AddAccountModal } from "@/features/finanzas/components";
import { getAccounts, createAccount, updateAccount, deleteAccount } from "@/features/finanzas/api/accounts";
import { useAuth } from "@/contexts/AuthContext";
import type { Account } from "@/features/finanzas/types";

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(v);

export default function FinanzasCuentasPage() {
  const { user } = useAuth();
  const [accounts, setAccounts]         = useState<Account[]>([]);
  const [isModalOpen, setIsModalOpen]   = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | undefined>();
  const [loading, setLoading]           = useState(true);

  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false, accountId: "", accountName: "", accountBalance: 0,
  });
  const [alertDialog, setAlertDialog] = useState({
    isOpen: false, title: "", message: "",
    type: "error" as "success" | "error" | "warning" | "info",
  });

  useEffect(() => { if (user) loadAccounts(); }, [user]);

  const loadAccounts = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getAccounts(user.id);
    if (data) setAccounts(data);
    setLoading(false);
  };

  const handleAddAccount = async (
    newAccount: Omit<Account, "id" | "created_at" | "updated_at" | "user_id">
  ) => {
    if (!user) return;
    const account = await createAccount(user.id, {
      name: newAccount.name, type: newAccount.type,
      current_balance: newAccount.current_balance, status: newAccount.status,
    });
    if (account) await loadAccounts();
  };

  const handleEditAccount = async (
    updated: Omit<Account, "id" | "created_at" | "updated_at" | "user_id">
  ) => {
    if (!editingAccount || !user) return;
    const ok = await updateAccount(editingAccount.id, {
      name: updated.name, type: updated.type,
      current_balance: updated.current_balance, status: updated.status,
    });
    if (ok) { await loadAccounts(); setEditingAccount(undefined); }
  };

  const handleDeleteAccount = (accountId: string) => {
    const account = accounts.find((a) => a.id === accountId);
    if (!account) return;
    setConfirmDialog({
      isOpen: true, accountId,
      accountName: account.name, accountBalance: account.current_balance,
    });
  };

  const confirmDelete = async () => {
    try {
      await deleteAccount(confirmDialog.accountId);
      await loadAccounts();
      setAlertDialog({ isOpen: true, title: "Cuenta eliminada", message: "La cuenta ha sido eliminada.", type: "success" });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "";
      setAlertDialog({
        isOpen: true, title: "Error al eliminar",
        message: msg.includes("foreign key") || msg.includes("violates")
          ? "No se puede eliminar esta cuenta porque tiene transacciones asociadas. Elimina o reasigna las transacciones primero."
          : "Ocurrió un error al eliminar la cuenta. Intenta de nuevo.",
        type: "error",
      });
    }
  };

  const totalBalance   = accounts.reduce((s, a) => s + a.current_balance, 0);
  const activeAccounts = accounts.filter((a) => a.status === "active").length;

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Cuentas</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Gestión de cuentas y saldos</p>
        </div>
        <button
          onClick={() => { setEditingAccount(undefined); setIsModalOpen(true); }}
          disabled={!user}
          className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors duration-150 disabled:opacity-40"
        >
          <Icon name={iconsMap.add} size={14} />
          Nueva cuenta
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-px bg-zinc-800/40 rounded-xl overflow-hidden max-w-lg">
        <div className="bg-zinc-900 px-5 py-4">
          <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Saldo total</p>
          <p className="text-2xl font-bold font-mono text-zinc-100 tabular-nums">{fmt(totalBalance)}</p>
          <p className="text-[10px] text-zinc-600 mt-1">Suma de todas las cuentas</p>
        </div>
        <div className="bg-zinc-900 px-5 py-4">
          <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Cuentas activas</p>
          <p className="text-2xl font-bold font-mono text-lime-400 tabular-nums">{activeAccounts}</p>
          <p className="text-[10px] text-zinc-600 mt-1">De {accounts.length} en total</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800/60">
          <p className="text-xs font-semibold text-zinc-100">Lista de cuentas</p>
          <p className="text-[10px] text-zinc-500 mt-0.5">Todas tus cuentas y sus saldos actuales</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <p className="text-xs text-zinc-600">Cargando cuentas…</p>
          </div>
        ) : accounts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2">
            <p className="text-xs text-zinc-500">No tienes cuentas todavía.</p>
            <button
              onClick={() => { setEditingAccount(undefined); setIsModalOpen(true); }}
              className="text-xs text-lime-400 hover:text-lime-300 transition-colors"
            >
              Crear primera cuenta →
            </button>
          </div>
        ) : (
          <AccountsTable
            accounts={accounts}
            onEdit={(account) => { setEditingAccount(account); setIsModalOpen(true); }}
            onDelete={handleDeleteAccount}
          />
        )}
      </div>

      {/* Modal */}
      <AddAccountModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingAccount(undefined); }}
        onSubmit={editingAccount ? handleEditAccount : handleAddAccount}
        initialData={editingAccount}
      />

      {/* Dialogs */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDelete}
        title="Eliminar cuenta"
        message={`Estás a punto de eliminar permanentemente:\n\nCuenta: ${confirmDialog.accountName}\nSaldo: ${fmt(confirmDialog.accountBalance)}\n\nADVERTENCIA: Se eliminará junto con todas sus transacciones asociadas. Esta acción es irreversible.`}
        confirmText="Sí, eliminar permanentemente"
        cancelText="No, mantener cuenta"
        type="danger"
      />
      <AlertDialog
        isOpen={alertDialog.isOpen}
        onClose={() => setAlertDialog({ ...alertDialog, isOpen: false })}
        title={alertDialog.title}
        message={alertDialog.message}
        type={alertDialog.type}
      />
    </div>
  );
}
