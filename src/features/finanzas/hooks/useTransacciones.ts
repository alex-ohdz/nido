"use client";

import { useState, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useHousehold } from "@/contexts";
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "@/features/finanzas/api/transactions";
import { fmtEURFull } from "@/lib";
import { getCategories } from "@/features/finanzas/api/categories";
import { getAccounts } from "@/features/finanzas/api/accounts";
import { getPersons } from "@/features/finanzas/api/persons";
import { qk } from "@/lib/queryKeys";
import type { Transaction, Category, Account, Person } from "@/features/finanzas/types";

export interface TxFilters {
  month: string;
  category: string;
  person: string;
  searchText: string;
}

interface ConfirmDialogState {
  isOpen: boolean;
  transactionId: string;
  transactionDescription: string;
  transactionAmount: number;
}

interface AlertDialogState {
  isOpen: boolean;
  title: string;
  message: string;
  type: "success" | "error" | "warning" | "info";
}

const INIT_CONFIRM: ConfirmDialogState = {
  isOpen: false, transactionId: "", transactionDescription: "", transactionAmount: 0,
};
const INIT_ALERT: AlertDialogState = {
  isOpen: false, title: "", message: "", type: "error",
};

export interface TxStats {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
}

export interface UseTransaccionesReturn {
  loading:             boolean;
  transactions:        Transaction[];
  categories:          Category[];
  accounts:            Account[];
  persons:             Person[];
  filters:             TxFilters;
  setFilters:          (f: TxFilters) => void;
  stats:               TxStats;
  editingTransaction:  Transaction | undefined;
  confirmDialog:       ConfirmDialogState;
  alertDialog:         AlertDialogState;
  repeatModalTx:       Transaction | null;
  openTxModal:         (tx?: Transaction) => void;
  closeTxModal:        () => void;
  closeAlert:          () => void;
  openRepeatModal:     (tx: Transaction) => void;
  closeRepeatModal:    () => void;
  handleAddTransaction:    (tx: Omit<Transaction, "id" | "household_id">) => Promise<void>;
  handleEditTransaction:   (tx: Omit<Transaction, "id" | "household_id">) => Promise<void>;
  handleToggleRecurring:   (transactionId: string) => Promise<void>;
  handleRepeatTransaction: (templateId: string, adjustment: number, adjustmentNote: string, date: string) => Promise<void>;
  requestDelete:       (transactionId: string) => void;
  cancelDelete:        () => void;
  confirmDelete:       () => Promise<void>;
  handleExportCSV:     () => void;
}

export function useTransacciones(): UseTransaccionesReturn {
  const { householdId } = useHousehold();
  const queryClient = useQueryClient();

  const [filters,            setFilters]            = useState<TxFilters>({ month: "all", category: "all", person: "all", searchText: "" });
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();
  const [confirmDialog,      setConfirmDialog]      = useState<ConfirmDialogState>(INIT_CONFIRM);
  const [alertDialog,        setAlertDialog]        = useState<AlertDialogState>(INIT_ALERT);
  const [repeatModalTx,      setRepeatModalTx]      = useState<Transaction | null>(null);

  const { data: transactions = [], isPending: l1 } = useQuery({
    queryKey: qk.transactions(householdId),
    queryFn:  () => getTransactions().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const { data: categories = [], isPending: l2 } = useQuery({
    queryKey: qk.categories(householdId),
    queryFn:  () => getCategories().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const { data: accounts = [], isPending: l3 } = useQuery({
    queryKey: qk.accounts(householdId),
    queryFn:  () => getAccounts().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const { data: persons = [], isPending: l4 } = useQuery({
    queryKey: qk.persons(householdId),
    queryFn:  () => getPersons().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const loading = !householdId || l1 || l2 || l3 || l4;

  const stats = useMemo<TxStats>(() => {
    const monthFiltered =
      filters.month === "all"
        ? transactions
        : transactions.filter(
            (tx) => parseInt(tx.date.slice(5, 7)) - 1 === parseInt(filters.month),
          );
    const totalIncome   = monthFiltered.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const totalExpenses = monthFiltered.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { totalIncome, totalExpenses, netBalance: totalIncome - totalExpenses };
  }, [transactions, filters.month]);

  const invalidateTx = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: qk.transactions(householdId) });
    void queryClient.invalidateQueries({ queryKey: qk.accounts(householdId) });
    void queryClient.invalidateQueries({ queryKey: qk.accountsActive(householdId) });
    void queryClient.invalidateQueries({ queryKey: qk.monthSummary(householdId, "") });
    void queryClient.invalidateQueries({ queryKey: qk.yearlySummary(householdId, 0) });
  }, [queryClient, householdId]);

  const openTxModal = useCallback((tx?: Transaction) => {
    setEditingTransaction(tx);
  }, []);

  const closeTxModal = useCallback(() => {
    setEditingTransaction(undefined);
  }, []);

  const closeAlert = useCallback(() => {
    setAlertDialog((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleAddTransaction = useCallback(
    async (newTx: Omit<Transaction, "id" | "household_id">) => {
      if (!householdId) return;
      try {
        const tx = await createTransaction(householdId, {
          account_id:     newTx.account_id,
          category_id:    newTx.category_id,
          person_id:      newTx.person_id,
          description:    newTx.description,
          amount:         newTx.amount,
          type:           newTx.type,
          date:           newTx.date,
          payment_method: newTx.payment_method,
          status:         newTx.status,
          note:           newTx.note,
          is_recurring:   newTx.is_recurring,
        });
        if (tx) invalidateTx();
      } catch {
        setAlertDialog({ isOpen: true, title: "Error al crear", message: "No se pudo crear la transacción.", type: "error" });
      }
    },
    [householdId, invalidateTx],
  );

  const handleEditTransaction = useCallback(
    async (updatedTx: Omit<Transaction, "id" | "household_id">) => {
      if (!editingTransaction || !householdId) return;
      try {
        const tx = await updateTransaction(editingTransaction.id, {
          account_id:     updatedTx.account_id,
          category_id:    updatedTx.category_id,
          person_id:      updatedTx.person_id,
          description:    updatedTx.description,
          amount:         updatedTx.amount,
          type:           updatedTx.type,
          date:           updatedTx.date,
          payment_method: updatedTx.payment_method,
          status:         updatedTx.status,
          note:           updatedTx.note,
          is_recurring:   updatedTx.is_recurring,
        });
        if (tx) { setEditingTransaction(undefined); invalidateTx(); }
      } catch {
        setAlertDialog({ isOpen: true, title: "Error al actualizar", message: "No se pudo actualizar la transacción.", type: "error" });
      }
    },
    [editingTransaction, householdId, invalidateTx],
  );

  const openRepeatModal = useCallback((tx: Transaction) => {
    setRepeatModalTx(tx);
  }, []);

  const closeRepeatModal = useCallback(() => {
    setRepeatModalTx(null);
  }, []);

  const handleToggleRecurring = useCallback(async (transactionId: string) => {
    const tx = transactions.find((t) => t.id === transactionId);
    if (!tx) return;
    try {
      await updateTransaction(transactionId, { is_recurring: !tx.is_recurring });
      invalidateTx();
    } catch {
      setAlertDialog({ isOpen: true, title: "Error", message: "No se pudo actualizar la transacción.", type: "error" });
    }
  }, [transactions, invalidateTx]);

  const handleRepeatTransaction = useCallback(
    async (templateId: string, adjustment: number, adjustmentNote: string, date: string) => {
      if (!householdId) return;
      const template = transactions.find((t) => t.id === templateId);
      if (!template) return;
      const total = template.amount + adjustment;
      const noteParts: string[] = [];
      if (adjustment !== 0) {
        const sign = adjustment > 0 ? "+" : "";
        noteParts.push(`Base ${fmtEURFull(template.amount)} ${sign}${fmtEURFull(adjustment)}`);
      }
      if (adjustmentNote.trim()) noteParts.push(adjustmentNote.trim());
      const [y, mo, d] = date.split("-").map(Number);
      const dateObj = new Date(y, mo - 1, d, 12, 0, 0);
      try {
        await createTransaction(householdId, {
          account_id:     template.account_id,
          category_id:    template.category_id,
          person_id:      template.person_id,
          description:    template.description,
          amount:         total,
          type:           template.type,
          date:           dateObj.toISOString(),
          payment_method: template.payment_method,
          status:         "completed",
          note:           noteParts.length > 0 ? noteParts.join(" — ") : (template.note || null),
          is_recurring:   false,
        });
        invalidateTx();
        setRepeatModalTx(null);
        setAlertDialog({ isOpen: true, title: "Transacción registrada", message: `${template.description || "Transacción"} registrada por ${fmtEURFull(total)}.`, type: "success" });
      } catch {
        setAlertDialog({ isOpen: true, title: "Error al registrar", message: "No se pudo crear la transacción.", type: "error" });
      }
    },
    [householdId, transactions, invalidateTx],
  );

  const requestDelete = useCallback(
    (transactionId: string) => {
      const tx = transactions.find((t) => t.id === transactionId);
      if (!tx) return;
      setConfirmDialog({
        isOpen: true,
        transactionId,
        transactionDescription: tx.description,
        transactionAmount:      tx.amount,
      });
    },
    [transactions],
  );

  const cancelDelete = useCallback(() => {
    setConfirmDialog(INIT_CONFIRM);
  }, []);

  const confirmDelete = useCallback(async () => {
    try {
      await deleteTransaction(confirmDialog.transactionId);
      invalidateTx();
      setAlertDialog({ isOpen: true, title: "Transacción eliminada", message: "La transacción ha sido eliminada.", type: "success" });
    } catch {
      setAlertDialog({ isOpen: true, title: "Error al eliminar", message: "No se pudo eliminar la transacción.", type: "error" });
    } finally {
      setConfirmDialog(INIT_CONFIRM);
    }
  }, [confirmDialog.transactionId, invalidateTx]);

  const handleExportCSV = useCallback(() => {
    const headers = ["Fecha", "Cuenta", "Persona", "Categoría", "Tipo", "Monto", "Nota"];
    const rows = transactions.map((tx) => {
      const acc  = accounts.find((a) => a.id === tx.account_id);
      const cat  = categories.find((c) => c.id === tx.category_id);
      const pers = persons.find((p) => p.id === tx.person_id);
      return [
        tx.date.slice(0, 10),
        acc?.name  || "",
        pers?.name || "",
        cat?.name  || "",
        tx.type === "income" ? "Ingreso" : "Gasto",
        tx.amount.toFixed(2),
        tx.note?.replace("[RECURRING_SALARY]", "").trim() || "",
      ];
    });
    const csv  = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href     = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    link.download = `transacciones-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  }, [transactions, accounts, categories, persons]);

  return {
    loading, transactions, categories, accounts, persons,
    filters, setFilters,
    stats,
    editingTransaction,
    confirmDialog, alertDialog,
    repeatModalTx,
    openTxModal, closeTxModal, closeAlert,
    openRepeatModal, closeRepeatModal,
    handleAddTransaction, handleEditTransaction,
    handleToggleRecurring, handleRepeatTransaction,
    requestDelete, cancelDelete, confirmDelete,
    handleExportCSV,
  };
}
