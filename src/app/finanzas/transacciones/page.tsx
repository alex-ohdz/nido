"use client";

import { useCallback } from "react";
import { Icon, ConfirmDialog, AlertDialog } from "@/components/ui";
import { iconsMap, fmtEUR } from "@/lib";
import {
  TransactionsTable,
  FiltersBar,
  AddTransactionModal,
  RepeatTransactionModal,
  TransaccionesSkeleton,
} from "@/features/finanzas/components";
import { useTransacciones } from "@/features/finanzas/hooks/useTransacciones";
import { useModalRoute } from "@/lib/useModalRoute";
import type { Transaction } from "@/features/finanzas/types";

type TxInput = Parameters<ReturnType<typeof useTransacciones>["handleAddTransaction"]>[0];

export default function FinanzasTransaccionesPage() {
  const {
    loading, transactions, totalCount, page, totalPages, setPage,
    categories, accounts, persons,
    filters, setFilters,
    stats: { totalIncome, totalExpenses, netBalance },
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
  } = useTransacciones();

  const filtersActive =
    filters.month !== "all" || filters.category !== "all" ||
    filters.person !== "all" || filters.searchText !== "";

  const txRoute     = useModalRoute("nueva");
  const repeatRoute = useModalRoute("repetir");

  const openTx = useCallback((tx?: Transaction) => {
    openTxModal(tx);
    txRoute.open(tx ? { id: tx.id } : undefined);
  }, [openTxModal, txRoute]);

  const closeTx = useCallback(() => {
    closeTxModal();
    txRoute.close();
  }, [closeTxModal, txRoute]);

  const onTxSubmit = useCallback(async (data: TxInput) => {
    await (editingTransaction ? handleEditTransaction(data) : handleAddTransaction(data));
    closeTx();
  }, [editingTransaction, handleEditTransaction, handleAddTransaction, closeTx]);

  const openRepeat = useCallback((tx: Transaction) => {
    openRepeatModal(tx);
    repeatRoute.open({ id: tx.id });
  }, [openRepeatModal, repeatRoute]);

  const closeRepeat = useCallback(() => {
    closeRepeatModal();
    repeatRoute.close();
  }, [closeRepeatModal, repeatRoute]);

  const onRepeatSubmit = useCallback(
    async (templateId: string, adjustment: number, adjustmentNote: string, date: string) => {
      await handleRepeatTransaction(templateId, adjustment, adjustmentNote, date);
      repeatRoute.close();
    },
    [handleRepeatTransaction, repeatRoute],
  );

  if (loading) return <TransaccionesSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Transacciones</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Historial de ingresos y gastos</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { void handleExportCSV(); }}
            disabled={exportingCSV}
            className="flex items-center gap-2 px-3 py-2 border border-zinc-700 text-zinc-400 text-xs font-medium rounded-lg hover:bg-zinc-800 hover:text-zinc-200 transition-colors disabled:opacity-40"
          >
            <Icon name={iconsMap.download} size={13} />
            {exportingCSV ? "Exportando…" : "Exportar CSV"}
          </button>
          <button
            onClick={() => openTx()}
            disabled={accounts.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors disabled:opacity-40"
          >
            <Icon name={iconsMap.add} size={13} />
            Nueva transacción
          </button>
        </div>
      </div>

      {/* Compact stats + filters bar */}
      <div className="flex items-center gap-3 px-4 py-2.5 bg-zinc-900 border border-zinc-800/60 rounded-xl">
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[9px] font-medium tracking-widest uppercase text-zinc-600">Ingresos</span>
            <span className="text-sm font-bold font-mono text-lime-400 tabular-nums">{fmtEUR(totalIncome)}</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[9px] font-medium tracking-widest uppercase text-zinc-600">Gastos</span>
            <span className="text-sm font-bold font-mono text-red-400 tabular-nums">{fmtEUR(totalExpenses)}</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[9px] font-medium tracking-widest uppercase text-zinc-600">Balance</span>
            <span className={`text-sm font-bold font-mono tabular-nums ${netBalance >= 0 ? "text-zinc-100" : "text-red-400"}`}>
              {fmtEUR(netBalance)}
            </span>
          </div>
        </div>

        <div className="h-4 w-px bg-zinc-700/50 shrink-0" />

        <FiltersBar filters={filters} categories={categories} persons={persons} onFilterChange={setFilters} />
      </div>

      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800/60">
          <p className="text-xs font-semibold text-zinc-100">Historial de transacciones</p>
          <p className="text-[10px] text-zinc-500 mt-0.5">
            {totalCount} transacción{totalCount !== 1 ? "es" : ""}
          </p>
        </div>

        {totalCount === 0 && !filtersActive ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2">
            <p className="text-xs text-zinc-500">No hay transacciones todavía.</p>
            <button
              onClick={() => openTx()}
              className="text-xs text-lime-400 hover:text-lime-300 transition-colors"
            >
              Crear primera transacción →
            </button>
          </div>
        ) : (
          <TransactionsTable
            transactions={transactions}
            categories={categories}
            accounts={accounts}
            persons={persons}
            page={page}
            totalPages={totalPages}
            totalCount={totalCount}
            onPageChange={setPage}
            onEdit={openTx}
            onDelete={requestDelete}
            onBulkDelete={requestBulkDelete}
            onRepeat={openRepeat}
            onToggleRecurring={handleToggleRecurring}
          />
        )}
      </div>

      <AddTransactionModal
        isOpen={txRoute.isOpen}
        onClose={closeTx}
        onSubmit={onTxSubmit}
        accounts={accounts}
        categories={categories}
        persons={persons}
        editingTransaction={editingTransaction}
      />

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={cancelDelete}
        onConfirm={() => { void confirmDelete(); }}
        title="Eliminar transacción"
        message={`¿Eliminar esta transacción?\n\n${confirmDialog.transactionDescription}\n${fmtEUR(confirmDialog.transactionAmount)}\n\nEsta acción es irreversible.`}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        type="danger"
      />
      <ConfirmDialog
        isOpen={bulkDeleteConfirm.isOpen}
        onClose={cancelBulkDelete}
        onConfirm={() => { void confirmBulkDelete(); }}
        title="Eliminar transacciones"
        message={`¿Eliminar ${bulkDeleteConfirm.transactionIds.length} transacción${bulkDeleteConfirm.transactionIds.length !== 1 ? "es" : ""} seleccionada${bulkDeleteConfirm.transactionIds.length !== 1 ? "s" : ""}?\n\nEsta acción es irreversible.`}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        type="danger"
      />
      <AlertDialog
        isOpen={alertDialog.isOpen}
        onClose={closeAlert}
        title={alertDialog.title}
        message={alertDialog.message}
        type={alertDialog.type}
      />

      <RepeatTransactionModal
        isOpen={repeatRoute.isOpen}
        transaction={repeatModalTx}
        categories={categories}
        accounts={accounts}
        onClose={closeRepeat}
        onSubmit={onRepeatSubmit}
      />
    </div>
  );
}
