"use client";

import { useState, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useHousehold } from "@/contexts";
import {
  createTransaction,
  updateTransaction,
  deleteTransaction,
  deleteTransactions,
  getTransactionsPage,
  getTransactionsStats,
  getTransactionsForExport,
  type TxQueryFilters,
} from "@/features/finanzas/api/transactions";
import { fmtEURFull } from "@/lib";
import { getCategories } from "@/features/finanzas/api/categories";
import { getAccounts } from "@/features/finanzas/api/accounts";
import { getPersons } from "@/features/finanzas/api/persons";
import { qk } from "@/lib/queryKeys";
import type { Transaction, Category, Account, Person } from "@/features/finanzas/types";

const PAGE_SIZE = 25;

export interface TxFilters {
  month: string;    // "all" | "YYYY-MM"
  category: string; // "all" | uuid
  person: string;   // "all" | uuid
  searchText: string;
}

interface ConfirmDialogState {
  isOpen: boolean;
  transactionId: string;
  transactionDescription: string;
  transactionAmount: number;
}

interface BulkDeleteConfirmState {
  isOpen: boolean;
  transactionIds: string[];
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
const INIT_BULK_CONFIRM: BulkDeleteConfirmState = { isOpen: false, transactionIds: [] };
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
  transactions:        Transaction[]; // current page only
  totalCount:          number;
  page:                number;
  totalPages:          number;
  setPage:             (page: number) => void;
  categories:          Category[];
  accounts:            Account[];
  persons:             Person[];
  filters:             TxFilters;
  setFilters:          (f: TxFilters) => void;
  stats:               TxStats;
  editingTransaction:  Transaction | undefined;
  confirmDialog:       ConfirmDialogState;
  bulkDeleteConfirm:   BulkDeleteConfirmState;
  alertDialog:         AlertDialogState;
  repeatModalTx:       Transaction | null;
  openTxModal:         (tx?: Transaction) => void;
  closeTxModal:        () => void;
  closeAlert:          () => void;
  openRepeatModal:     (tx: Transaction) => void;
  closeRepeatModal:    () => void;
  handleAddTransaction:    (tx: Omit<Transaction, "id" | "household_id">) => Promise<void>;
  handleEditTransaction:   (tx: Omit<Transaction, "id" | "household_id">) => Promise<void>;
  handleToggleRecurring:   (tx: Transaction) => Promise<void>;
  handleRepeatTransaction: (templateId: string, adjustment: number, adjustmentNote: string, date: string) => Promise<void>;
  requestDelete:       (tx: Transaction) => void;
  cancelDelete:        () => void;
  confirmDelete:       () => Promise<void>;
  requestBulkDelete:   (transactionIds: string[]) => void;
  cancelBulkDelete:    () => void;
  confirmBulkDelete:   () => Promise<void>;
  exportingCSV:        boolean;
  handleExportCSV:     () => Promise<void>;
}

export function useTransacciones(): UseTransaccionesReturn {
  const { householdId } = useHousehold();
  const queryClient = useQueryClient();

  const [filters,            setFiltersState]      = useState<TxFilters>({ month: "all", category: "all", person: "all", searchText: "" });
  const [page,               setPage]              = useState(1);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();
  const [confirmDialog,      setConfirmDialog]      = useState<ConfirmDialogState>(INIT_CONFIRM);
  const [bulkDeleteConfirm,  setBulkDeleteConfirm]  = useState<BulkDeleteConfirmState>(INIT_BULK_CONFIRM);
  const [alertDialog,        setAlertDialog]        = useState<AlertDialogState>(INIT_ALERT);
  const [repeatModalTx,      setRepeatModalTx]      = useState<Transaction | null>(null);
  const [exportingCSV,       setExportingCSV]       = useState(false);

  const setFilters = useCallback((f: TxFilters) => {
    setFiltersState(f);
    setPage(1);
  }, []);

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

  // Free-text search matches category/account names too — resolve those
  // against the (small, already-loaded) lists so the server query can stay
  // a plain filter instead of a cross-table search.
  const matchingCategoryIds = useMemo(() => {
    const q = filters.searchText.trim().toLowerCase();
    if (!q) return [];
    return categories.filter((c) => c.name.toLowerCase().includes(q)).map((c) => c.id);
  }, [categories, filters.searchText]);

  const matchingAccountIds = useMemo(() => {
    const q = filters.searchText.trim().toLowerCase();
    if (!q) return [];
    return accounts.filter((a) => a.name.toLowerCase().includes(q)).map((a) => a.id);
  }, [accounts, filters.searchText]);

  const queryFilters: TxQueryFilters = useMemo(() => ({
    month: filters.month,
    categoryId: filters.category,
    personId: filters.person,
    searchText: filters.searchText,
    matchingCategoryIds,
    matchingAccountIds,
  }), [filters, matchingCategoryIds, matchingAccountIds]);

  // Categories/accounts must be loaded first so matchingCategoryIds/matchingAccountIds are accurate.
  const filtersReady = !l2 && !l3;

  const { data: pageResult, isPending: l1 } = useQuery({
    queryKey: qk.transactionsPage(householdId, queryFilters, page, PAGE_SIZE),
    queryFn:  () => getTransactionsPage(queryFilters, page, PAGE_SIZE),
    enabled:  !!householdId && filtersReady,
  });
  const transactions = useMemo(() => (pageResult?.rows ?? []) as Transaction[], [pageResult]);
  const totalCount = pageResult?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const { data: rawStats, isPending: l5 } = useQuery({
    queryKey: qk.transactionsStats(householdId, queryFilters),
    queryFn:  () => getTransactionsStats(queryFilters),
    enabled:  !!householdId && filtersReady,
  });
  const stats = useMemo<TxStats>(() => {
    const totalIncome = rawStats?.totalIncome ?? 0;
    const totalExpenses = rawStats?.totalExpenses ?? 0;
    return { totalIncome, totalExpenses, netBalance: totalIncome - totalExpenses };
  }, [rawStats]);

  const loading = !householdId || l1 || l2 || l3 || l4 || l5;

  const invalidateTx = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["transactionsPage", householdId] });
    void queryClient.invalidateQueries({ queryKey: ["transactionsStats", householdId] });
    void queryClient.invalidateQueries({ queryKey: ["recentTransactions", householdId] });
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

  const handleToggleRecurring = useCallback(async (tx: Transaction) => {
    try {
      await updateTransaction(tx.id, { is_recurring: !tx.is_recurring });
      invalidateTx();
    } catch {
      setAlertDialog({ isOpen: true, title: "Error", message: "No se pudo actualizar la transacción.", type: "error" });
    }
  }, [invalidateTx]);

  const handleRepeatTransaction = useCallback(
    async (templateId: string, adjustment: number, adjustmentNote: string, date: string) => {
      if (!householdId) return;
      const template = repeatModalTx;
      if (!template || template.id !== templateId) return;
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
    [householdId, repeatModalTx, invalidateTx],
  );

  const requestDelete = useCallback((tx: Transaction) => {
    setConfirmDialog({
      isOpen: true,
      transactionId: tx.id,
      transactionDescription: tx.description,
      transactionAmount: tx.amount,
    });
  }, []);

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

  const requestBulkDelete = useCallback((transactionIds: string[]) => {
    if (transactionIds.length === 0) return;
    setBulkDeleteConfirm({ isOpen: true, transactionIds });
  }, []);

  const cancelBulkDelete = useCallback(() => {
    setBulkDeleteConfirm(INIT_BULK_CONFIRM);
  }, []);

  const confirmBulkDelete = useCallback(async () => {
    const { transactionIds } = bulkDeleteConfirm;
    try {
      await deleteTransactions(transactionIds);
      invalidateTx();
      setAlertDialog({
        isOpen: true,
        title: "Transacciones eliminadas",
        message: `${transactionIds.length} transacción${transactionIds.length !== 1 ? "es" : ""} eliminada${transactionIds.length !== 1 ? "s" : ""}.`,
        type: "success",
      });
    } catch {
      setAlertDialog({ isOpen: true, title: "Error al eliminar", message: "No se pudieron eliminar las transacciones seleccionadas.", type: "error" });
    } finally {
      setBulkDeleteConfirm(INIT_BULK_CONFIRM);
    }
  }, [bulkDeleteConfirm, invalidateTx]);

  // Exports whatever the current filters match, not just the visible page —
  // a deliberate one-off fetch, unlike the bounded page/stats queries above.
  const handleExportCSV = useCallback(async () => {
    if (exportingCSV) return;
    setExportingCSV(true);
    try {
      const rows = await getTransactionsForExport(queryFilters);
      const headers = ["Fecha", "Cuenta", "Persona", "Categoría", "Tipo", "Monto", "Nota"];
      const csvRows = rows.map((tx) => [
        tx.date.slice(0, 10),
        tx.account?.name  || "",
        tx.person?.name   || "",
        tx.category?.name || "",
        tx.type === "income" ? "Ingreso" : "Gasto",
        tx.amount.toFixed(2),
        tx.note?.replace("[RECURRING_SALARY]", "").trim() || "",
      ]);
      const csv  = [headers, ...csvRows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
      const link = document.createElement("a");
      link.href     = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
      link.download = `transacciones-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
    } catch {
      setAlertDialog({ isOpen: true, title: "Error al exportar", message: "No se pudo generar el archivo CSV.", type: "error" });
    } finally {
      setExportingCSV(false);
    }
  }, [exportingCSV, queryFilters]);

  return {
    loading, transactions, totalCount, page, totalPages, setPage,
    categories, accounts, persons,
    filters, setFilters,
    stats,
    editingTransaction,
    confirmDialog, bulkDeleteConfirm, alertDialog,
    repeatModalTx,
    openTxModal, closeTxModal, closeAlert,
    openRepeatModal, closeRepeatModal,
    handleAddTransaction, handleEditTransaction,
    handleToggleRecurring, handleRepeatTransaction,
    requestDelete, cancelDelete, confirmDelete,
    requestBulkDelete, cancelBulkDelete, confirmBulkDelete,
    exportingCSV, handleExportCSV,
  };
}
