"use client";

import { useState, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useHousehold } from "@/contexts";
import { getAccounts, createAccount, updateAccount, deleteAccount, recalculateAccountBalance } from "@/features/finanzas/api/accounts";
import { qk } from "@/lib/queryKeys";
import { fmtEURFull } from "@/lib";
import type { Account } from "@/features/finanzas/types";

interface AlertState {
  isOpen: boolean;
  title:  string;
  message: string;
  type:   "success" | "error" | "warning" | "info";
}

const INIT_ALERT: AlertState = { isOpen: false, title: "", message: "", type: "info" };

type AccountInput = Omit<Account, "id" | "created_at" | "updated_at" | "user_id" | "household_id">;

export interface UseAccountsReturn {
  loading:      boolean;
  accounts:     Account[];
  totalBalance: number;
  activeCount:  number;

  editingAccount:    Account | undefined;
  openAccountModal:  (account?: Account) => void;
  closeAccountModal: () => void;
  handleAddAccount:  (data: AccountInput) => Promise<void>;
  handleEditAccount: (data: AccountInput) => Promise<void>;
  handleDeleteAccount: (accountId: string) => void;
  handleRecalculateBalance: (accountId: string) => void;

  accountConfirm: { isOpen: boolean; accountId: string; accountName: string; accountBalance: number };
  recalcConfirm:  { isOpen: boolean; accountId: string; accountName: string; accountBalance: number };
  alertDialog:    AlertState;
  confirmDeleteAccount: () => Promise<void>;
  confirmRecalculateBalance: () => Promise<void>;
  closeAccountConfirm: () => void;
  closeRecalcConfirm:  () => void;
  closeAlert:          () => void;
}

export function useAccounts(): UseAccountsReturn {
  const { householdId } = useHousehold();
  const queryClient = useQueryClient();

  const { data: accounts = [], isPending: l1 } = useQuery({
    queryKey: qk.accounts(householdId),
    queryFn:  () => getAccounts().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const [editingAccount, setEditingAccount] = useState<Account | undefined>();

  const [accountConfirm, setAccountConfirm] = useState({
    isOpen: false, accountId: "", accountName: "", accountBalance: 0,
  });
  const [recalcConfirm, setRecalcConfirm] = useState({
    isOpen: false, accountId: "", accountName: "", accountBalance: 0,
  });
  const [alertDialog, setAlertDialog] = useState<AlertState>(INIT_ALERT);

  const totalBalance = useMemo(() => accounts.reduce((s, a) => s + a.current_balance, 0), [accounts]);
  const activeCount  = useMemo(() => accounts.filter((a) => a.status === "active").length, [accounts]);

  const invalidateAccounts = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: qk.accounts(householdId) });
    void queryClient.invalidateQueries({ queryKey: qk.accountsActive(householdId) });
  }, [queryClient, householdId]);

  const openAccountModal  = useCallback((account?: Account) => { setEditingAccount(account); }, []);
  const closeAccountModal = useCallback(() => { setEditingAccount(undefined); }, []);

  const handleAddAccount = useCallback(async (data: AccountInput) => {
    if (!householdId) return;
    await createAccount(householdId, data);
    invalidateAccounts();
  }, [householdId, invalidateAccounts]);

  const handleEditAccount = useCallback(async (data: AccountInput) => {
    if (!editingAccount || !householdId) return;
    await updateAccount(editingAccount.id, data);
    invalidateAccounts();
  }, [editingAccount, householdId, invalidateAccounts]);

  const handleDeleteAccount = useCallback((accountId: string) => {
    const account = accounts.find((a) => a.id === accountId);
    if (!account) return;
    setAccountConfirm({ isOpen: true, accountId, accountName: account.name, accountBalance: account.current_balance });
  }, [accounts]);

  const confirmDeleteAccount = useCallback(async () => {
    try {
      await deleteAccount(accountConfirm.accountId);
      invalidateAccounts();
      setAlertDialog({ isOpen: true, title: "Cuenta eliminada", message: "La cuenta ha sido eliminada correctamente.", type: "success" });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "";
      setAlertDialog({
        isOpen: true, title: "Error al eliminar",
        message: msg.includes("foreign key") || msg.includes("violates")
          ? "No se puede eliminar esta cuenta porque tiene transacciones asociadas."
          : "Ocurrió un error al eliminar la cuenta. Intenta de nuevo.",
        type: "error",
      });
    }
  }, [accountConfirm.accountId, invalidateAccounts]);

  const closeAccountConfirm = useCallback(() => setAccountConfirm({ isOpen: false, accountId: "", accountName: "", accountBalance: 0 }), []);

  const handleRecalculateBalance = useCallback((accountId: string) => {
    const account = accounts.find((a) => a.id === accountId);
    if (!account) return;
    setRecalcConfirm({ isOpen: true, accountId, accountName: account.name, accountBalance: account.current_balance });
  }, [accounts]);

  const confirmRecalculateBalance = useCallback(async () => {
    const { accountId, accountName, accountBalance } = recalcConfirm;
    try {
      const newBalance = await recalculateAccountBalance(accountId);
      invalidateAccounts();
      setAlertDialog({
        isOpen: true,
        title: "Saldo recalculado",
        message: newBalance === accountBalance
          ? `El saldo de "${accountName}" ya coincidía con su historial: ${fmtEURFull(newBalance)}.`
          : `"${accountName}": ${fmtEURFull(accountBalance)} → ${fmtEURFull(newBalance)}, según sus transacciones completadas.`,
        type: "success",
      });
    } catch {
      setAlertDialog({ isOpen: true, title: "Error al recalcular", message: "No se pudo recalcular el saldo. Intenta de nuevo.", type: "error" });
    } finally {
      setRecalcConfirm({ isOpen: false, accountId: "", accountName: "", accountBalance: 0 });
    }
  }, [recalcConfirm, invalidateAccounts]);

  const closeRecalcConfirm = useCallback(() => setRecalcConfirm({ isOpen: false, accountId: "", accountName: "", accountBalance: 0 }), []);

  const closeAlert = useCallback(() => setAlertDialog(INIT_ALERT), []);

  return {
    loading: !householdId || l1,
    accounts, totalBalance, activeCount,
    editingAccount, openAccountModal, closeAccountModal,
    handleAddAccount, handleEditAccount, handleDeleteAccount, handleRecalculateBalance,
    accountConfirm, recalcConfirm, alertDialog,
    confirmDeleteAccount, confirmRecalculateBalance,
    closeAccountConfirm, closeRecalcConfirm, closeAlert,
  };
}
