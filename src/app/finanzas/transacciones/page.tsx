"use client";

import { useState, useEffect } from "react";
import { Icon, ConfirmDialog, AlertDialog } from "@/components/ui";
import { iconsMap } from "@/lib";
import { TransactionsTable, FiltersBar, AddTransactionModal } from "@/features/finanzas/components";
import { getTransactions, createTransaction, updateTransaction, deleteTransaction } from "@/features/finanzas/api/transactions";
import { getCategories } from "@/features/finanzas/api/categories";
import { getAccounts } from "@/features/finanzas/api/accounts";
import { getPersons } from "@/features/finanzas/api/persons";
import { useAuth } from "@/contexts/AuthContext";
import type { Transaction, Category, Account, Person } from "@/features/finanzas/types";

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

export default function FinanzasTransaccionesPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories]     = useState<Category[]>([]);
  const [accounts, setAccounts]         = useState<Account[]>([]);
  const [persons, setPersons]           = useState<Person[]>([]);
  const [isModalOpen, setIsModalOpen]   = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();
  const [loading, setLoading]           = useState(true);
  const [filters, setFilters]           = useState({ month: "all", category: "all", person: "all", searchText: "" });

  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false, transactionId: "", transactionDescription: "", transactionAmount: 0,
  });
  const [alertDialog, setAlertDialog] = useState({
    isOpen: false, title: "", message: "",
    type: "error" as "success" | "error" | "warning" | "info",
  });

  useEffect(() => { if (user) loadData(); }, [user]);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    const [txData, catData, accData, persData] = await Promise.all([
      getTransactions(user.id),
      getCategories(user.id),
      getAccounts(user.id),
      getPersons(user.id),
    ]);
    if (txData)  setTransactions(txData);
    if (catData) setCategories(catData);
    if (accData) setAccounts(accData);
    if (persData) setPersons(persData);
    setLoading(false);
  };

  const handleAddTransaction = async (newTx: Omit<Transaction, "id">) => {
    if (!user) return;
    try {
      const tx = await createTransaction(user.id, {
        account_id: newTx.account_id, category_id: newTx.category_id,
        person_id: newTx.person_id, description: newTx.description,
        amount: newTx.amount, type: newTx.type, date: newTx.date,
        payment_method: newTx.payment_method, status: newTx.status, note: newTx.note,
      });
      if (tx) await loadData();
    } catch {
      setAlertDialog({ isOpen: true, title: "Error al crear", message: "No se pudo crear la transacción.", type: "error" });
    }
  };

  const handleEditTransaction = async (updatedTx: Omit<Transaction, "id">) => {
    if (!editingTransaction || !user) return;
    try {
      const tx = await updateTransaction(editingTransaction.id, {
        account_id: updatedTx.account_id, category_id: updatedTx.category_id,
        person_id: updatedTx.person_id, description: updatedTx.description,
        amount: updatedTx.amount, type: updatedTx.type, date: updatedTx.date,
        payment_method: updatedTx.payment_method, status: updatedTx.status, note: updatedTx.note,
      });
      if (tx) { await loadData(); setEditingTransaction(undefined); }
    } catch {
      setAlertDialog({ isOpen: true, title: "Error al actualizar", message: "No se pudo actualizar la transacción.", type: "error" });
    }
  };

  const handleDeleteTransaction = (transactionId: string) => {
    const tx = transactions.find((t) => t.id === transactionId);
    if (!tx) return;
    setConfirmDialog({ isOpen: true, transactionId, transactionDescription: tx.description, transactionAmount: tx.amount });
  };

  const confirmDelete = async () => {
    try {
      await deleteTransaction(confirmDialog.transactionId);
      await loadData();
      setAlertDialog({ isOpen: true, title: "Transacción eliminada", message: "La transacción ha sido eliminada.", type: "success" });
    } catch {
      setAlertDialog({ isOpen: true, title: "Error al eliminar", message: "No se pudo eliminar la transacción.", type: "error" });
    }
  };

  const handleExportCSV = () => {
    const headers = ["Fecha", "Cuenta", "Persona", "Categoría", "Tipo", "Monto", "Nota"];
    const rows = transactions.map((tx) => {
      const acc  = accounts.find((a) => a.id === tx.account_id);
      const cat  = categories.find((c) => c.id === tx.category_id);
      const pers = persons.find((p) => p.id === tx.person_id);
      return [
        tx.date.slice(0, 10),
        acc?.name || "",
        pers?.name || "",
        cat?.name || "",
        tx.type === "income" ? "Ingreso" : "Gasto",
        tx.amount.toFixed(2),
        tx.note?.replace("[RECURRING_SALARY]", "").trim() || "",
      ];
    });
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    link.download = `transacciones-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  // Stats responden al filtro de mes activo
  const monthFiltered = transactions.filter((tx) => {
    if (filters.month === "all") return true;
    const mo = parseInt(tx.date.slice(5, 7)) - 1;
    return mo === parseInt(filters.month);
  });
  const totalIncome   = monthFiltered.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpenses = monthFiltered.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const netBalance    = totalIncome - totalExpenses;

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Transacciones</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Historial de ingresos y gastos</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 py-2 border border-zinc-700 text-zinc-400 text-xs font-medium rounded-lg hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
          >
            <Icon name={iconsMap.download} size={13} />
            Exportar CSV
          </button>
          <button
            onClick={() => { setEditingTransaction(undefined); setIsModalOpen(true); }}
            disabled={!user || accounts.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors disabled:opacity-40"
          >
            <Icon name={iconsMap.add} size={13} />
            Nueva transacción
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-px bg-zinc-800/40 rounded-xl overflow-hidden max-w-2xl">
        <div className="bg-zinc-900 px-5 py-4">
          <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Ingresos</p>
          <p className="text-2xl font-bold font-mono text-lime-400 tabular-nums">{fmt(totalIncome)}</p>
        </div>
        <div className="bg-zinc-900 px-5 py-4">
          <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Gastos</p>
          <p className="text-2xl font-bold font-mono text-red-400 tabular-nums">{fmt(totalExpenses)}</p>
        </div>
        <div className="bg-zinc-900 px-5 py-4">
          <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Balance neto</p>
          <p className={`text-2xl font-bold font-mono tabular-nums ${netBalance >= 0 ? "text-zinc-100" : "text-red-400"}`}>
            {fmt(netBalance)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <FiltersBar filters={filters} categories={categories} persons={persons} onFilterChange={setFilters} />

      {/* Table */}
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800/60 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-zinc-100">Historial de transacciones</p>
            <p className="text-[10px] text-zinc-500 mt-0.5">{transactions.length} transacciones en total</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <p className="text-xs text-zinc-600">Cargando transacciones…</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2">
            <p className="text-xs text-zinc-500">No hay transacciones todavía.</p>
            <button
              onClick={() => { setEditingTransaction(undefined); setIsModalOpen(true); }}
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
            filters={filters}
            onEdit={(tx) => { setEditingTransaction(tx); setIsModalOpen(true); }}
            onDelete={handleDeleteTransaction}
          />
        )}
      </div>

      {/* Modal */}
      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingTransaction(undefined); }}
        onSubmit={editingTransaction ? handleEditTransaction : handleAddTransaction}
        accounts={accounts}
        categories={categories}
        persons={persons}
        editingTransaction={editingTransaction}
      />

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={() => { setConfirmDialog({ ...confirmDialog, isOpen: false }); confirmDelete(); }}
        title="Eliminar transacción"
        message={`¿Eliminar esta transacción?\n\n${confirmDialog.transactionDescription}\n${fmt(confirmDialog.transactionAmount)}\n\nEsta acción es irreversible.`}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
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
