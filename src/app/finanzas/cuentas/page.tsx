"use client";

import { useState, useEffect } from "react";
import { Icon, ConfirmDialog, AlertDialog } from "@/components/ui";
import { iconsMap } from "@/lib";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AccountsTable, AddAccountModal } from "@/features/finanzas";
import { getAccounts, createAccount, updateAccount, deleteAccount } from "@/features/finanzas/api/accounts";
import { useAuth } from "@/contexts/AuthContext";
import type { Account, AccountInsert } from "@/features/finanzas/types";

export default function FinanzasCuentasPage() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | undefined>();
  const [loading, setLoading] = useState(true);
  
  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    accountId: "",
    accountName: "",
    accountBalance: 0,
  });
  
  // Alert dialog state
  const [alertDialog, setAlertDialog] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "error" as "success" | "error" | "warning" | "info",
  });

  const loadAccounts = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getAccounts(user.id);
    if (data) setAccounts(data);
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      loadAccounts();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleAddAccount = async (newAccount: Omit<Account, "id" | "created_at" | "updated_at" | "user_id">) => {
    if (!user) return;
    
    const account = await createAccount(user.id, {
      name: newAccount.name,
      type: newAccount.type,
      current_balance: newAccount.current_balance,
      status: newAccount.status,
    });
    
    if (account) {
      await loadAccounts();
    }
  };

  const handleEditAccount = async (updatedAccount: Omit<Account, "id" | "created_at" | "updated_at" | "user_id">) => {
    if (!editingAccount || !user) return;
    
    const success = await updateAccount(editingAccount.id, {
      name: updatedAccount.name,
      type: updatedAccount.type,
      current_balance: updatedAccount.current_balance,
      status: updatedAccount.status,
    });
    
    if (success) {
      await loadAccounts();
      setEditingAccount(undefined);
    }
  };

  const handleDeleteAccount = async (accountId: string) => {
    if (!user) return;
    
    const account = accounts.find(a => a.id === accountId);
    if (!account) return;
    
    // Open confirm dialog
    setConfirmDialog({
      isOpen: true,
      accountId: accountId,
      accountName: account.name,
      accountBalance: account.current_balance,
    });
  };

  const confirmDelete = async () => {
    try {
      console.log('Eliminando cuenta:', confirmDialog.accountId);
      await deleteAccount(confirmDialog.accountId);
      console.log('Cuenta eliminada exitosamente');
      await loadAccounts();
      
      // Show success message
      setAlertDialog({
        isOpen: true,
        title: "Cuenta eliminada",
        message: "La cuenta ha sido eliminada exitosamente.",
        type: "success",
      });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Error deleting account:', error);
      
      // Show error message
      setAlertDialog({
        isOpen: true,
        title: "Error al eliminar",
        message: error?.message?.includes('foreign key') || error?.message?.includes('violates')
          ? 'No se puede eliminar esta cuenta porque tiene transacciones asociadas.\n\nPrimero elimina o reasigna las transacciones.'
          : 'Ocurrió un error al eliminar la cuenta. Por favor intenta de nuevo.',
        type: "error",
      });
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.current_balance, 0);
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
            disabled={!user}
            className="flex justify-center items-center gap-2 px-3 tracking-wide bg-sky-600 hover:bg-sky-700 text-slate-950 font-medium text-sm rounded-lg disabled:opacity-50"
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
          {loading ? (
            <div className="text-center py-8 text-slate-500">Cargando cuentas...</div>
          ) : accounts.length === 0 ? (
            <div className="text-center py-8 text-slate-500">No tienes cuentas todavía. ¡Crea tu primera cuenta!</div>
          ) : (
            <AccountsTable
              accounts={accounts}
              onEdit={(account) => {
                setEditingAccount(account);
                setIsModalOpen(true);
              }}
              onDelete={handleDeleteAccount}
            />
          )}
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

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDelete}
        title="Eliminar cuenta"
        message={`Estás a punto de eliminar permanentemente:\n\nCuenta: ${confirmDialog.accountName}\nSaldo: ${formatCurrency(confirmDialog.accountBalance)}\n\nADVERTENCIA:\nSe eliminará la cuenta junto con todas sus transacciones asociadas.\n\nEsta acción es IRREVERSIBLE y no se puede deshacer.`}
        confirmText="Sí, eliminar permanentemente"
        cancelText="No, mantener cuenta"
        type="danger"
      />

      {/* Alert Dialog */}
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
