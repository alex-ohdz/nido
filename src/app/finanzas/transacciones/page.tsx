"use client";

import { useState, useEffect } from "react";
import { Icon, ConfirmDialog, AlertDialog } from "@/components/ui";
import { iconsMap } from "@/lib";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TransactionsTable,
  FiltersBar,
  AddTransactionModal,
} from "@/features/finanzas";
import { getTransactions, createTransaction, updateTransaction, deleteTransaction } from "@/features/finanzas/api/transactions";
import { getCategories } from "@/features/finanzas/api/categories";
import { getAccounts } from "@/features/finanzas/api/accounts";
import { getPersons } from "@/features/finanzas/api/persons";
import { useAuth } from "@/contexts/AuthContext";
import type { Transaction, Category, Account, Person, TransactionInsert } from "@/features/finanzas/types";

export default function FinanzasTransaccionesPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [persons, setPersons] = useState<Person[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    month: "all",
    category: "all",
    person: "all",
    searchText: "",
  });

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    transactionId: "",
    transactionDescription: "",
    transactionAmount: 0,
  });

  // Alert dialog state
  const [alertDialog, setAlertDialog] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "error" as "success" | "error" | "warning" | "info",
  });

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    const [txData, catData, accData, personsData] = await Promise.all([
      getTransactions(user.id),
      getCategories(user.id),
      getAccounts(user.id),
      getPersons(user.id)
    ]);
    if (txData) setTransactions(txData);
    if (catData) setCategories(catData);
    if (accData) setAccounts(accData);
    if (personsData) setPersons(personsData);
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleAddTransaction = async (newTx: Omit<Transaction, "id">) => {
    if (!user) return;
    
    try {
      const transaction = await createTransaction(user.id, {
        account_id: typeof newTx.account_id === 'string' ? newTx.account_id : newTx.account_id,
        category_id: typeof newTx.category_id === 'string' ? newTx.category_id : newTx.category_id,
        person_id: typeof newTx.person_id === 'string' ? newTx.person_id : newTx.person_id,
        description: newTx.description,
        amount: newTx.amount,
        type: newTx.type,
        date: newTx.date,
        payment_method: newTx.payment_method,
        status: newTx.status,
        note: newTx.note,
      });
      
      if (transaction) {
        await loadData();
        setAlertDialog({
          isOpen: true,
          title: "Transacción creada",
          message: "La transacción ha sido creada exitosamente.",
          type: "success",
        });
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Error creating transaction:', error);
      setAlertDialog({
        isOpen: true,
        title: "Error al crear",
        message: "Ocurrió un error al crear la transacción. Por favor intenta de nuevo.",
        type: "error",
      });
    }
  };

  const handleEditTransaction = async (updatedTx: Omit<Transaction, "id">) => {
    if (!editingTransaction || !user) return;
    
    try {
      const transaction = await updateTransaction(editingTransaction.id, {
        account_id: updatedTx.account_id,
        category_id: updatedTx.category_id,
        person_id: updatedTx.person_id,
        description: updatedTx.description,
        amount: updatedTx.amount,
        type: updatedTx.type,
        date: updatedTx.date,
        payment_method: updatedTx.payment_method,
        status: updatedTx.status,
        note: updatedTx.note,
      });
      
      if (transaction) {
        await loadData();
        setEditingTransaction(undefined);
        setAlertDialog({
          isOpen: true,
          title: "Transacción actualizada",
          message: "La transacción ha sido actualizada exitosamente.",
          type: "success",
        });
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Error updating transaction:', error);
      setAlertDialog({
        isOpen: true,
        title: "Error al actualizar",
        message: "Ocurrió un error al actualizar la transacción. Por favor intenta de nuevo.",
        type: "error",
      });
    }
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    if (!user) return;
    
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;
    
    // Open confirm dialog
    setConfirmDialog({
      isOpen: true,
      transactionId: transactionId,
      transactionDescription: transaction.description,
      transactionAmount: transaction.amount,
    });
  };

  const confirmDelete = async () => {
    try {
      console.log('Eliminando transacción:', confirmDialog.transactionId);
      await deleteTransaction(confirmDialog.transactionId);
      console.log('Transacción eliminada exitosamente');
      await loadData();
      
      // Show success message
      setAlertDialog({
        isOpen: true,
        title: "Transacción eliminada",
        message: "La transacción ha sido eliminada exitosamente.",
        type: "success",
      });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Error deleting transaction:', error);
      
      // Show error message
      setAlertDialog({
        isOpen: true,
        title: "Error al eliminar",
        message: "Ocurrió un error al eliminar la transacción. Por favor intenta de nuevo.",
        type: "error",
      });
    }
  };

  // Calcular totales
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpenses;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  // Exportar a CSV
  const handleExportCSV = () => {
    const headers = ["Fecha", "Cuenta", "Persona", "Categoría", "Tipo", "Monto", "Nota"];

    const rows = transactions.map((tx) => {
      const account = accounts.find((a) => a.id === tx.account_id);
      const category = categories.find((c) => c.id === tx.category_id);

      return [
        new Date(tx.date).toLocaleDateString("es-ES"),
        account?.name || "",
        tx.person_id || "",
        category?.name || "",
        tx.type === "income" ? "Ingreso" : "Gasto",
        tx.amount.toFixed(2),
        tx.note || "",
      ];
    });

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `transacciones-${new Date().toISOString().split("T")[0]}.csv`);
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-wide">Transacciones</h1>
          <h4 className="text-lg text-gray-400">Gestión de ingresos y gastos</h4>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 tracking-wide bg-transparent hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 font-medium text-sm rounded-lg"
          >
            <Icon name={iconsMap.download} size={18} />
            <p>Exportar CSV</p>
          </Button>
          <Button
            onClick={() => setIsModalOpen(true)}
            disabled={!user || accounts.length === 0}
            className="flex items-center gap-2 px-3 tracking-wide bg-sky-600 hover:bg-sky-700 text-slate-950 font-medium text-sm rounded-lg disabled:opacity-50"
          >
            <Icon name={iconsMap.add} size={18} />
            <p>Añadir Transacción</p>
          </Button>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-3">Total Ingresos</div>
          <div className="text-3xl font-semibold text-emerald-500">
            {formatCurrency(totalIncome)}
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-3">Total Gastos</div>
          <div className="text-3xl font-semibold text-red-500">
            {formatCurrency(totalExpenses)}
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-3">Balance Neto</div>
          <div
            className={`text-3xl font-semibold ${
              netBalance >= 0 ? "text-emerald-500" : "text-red-500"
            }`}
          >
            {formatCurrency(netBalance)}
          </div>
        </div>
      </div>

      {/* Filtros */}
      <FiltersBar filters={filters} categories={categories} onFilterChange={setFilters} />

      {/* Tabla */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Transacciones</CardTitle>
          <CardDescription>{transactions.length} transacciones registradas</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-slate-500">Cargando transacciones...</div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-8 text-slate-500">No hay transacciones todavía. ¡Crea tu primera transacción!</div>
          ) : (
            <TransactionsTable
              transactions={transactions}
              categories={categories}
              accounts={accounts}
              filters={filters}
              onEdit={(transaction) => {
                setEditingTransaction(transaction);
                setIsModalOpen(true);
              }}
              onDelete={handleDeleteTransaction}
            />
          )}
        </CardContent>
      </Card>

      {/* Modal */}
      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(undefined);
        }}
        onSubmit={editingTransaction ? handleEditTransaction : handleAddTransaction}
        accounts={accounts}
        categories={categories}
        persons={persons}
        editingTransaction={editingTransaction}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title="Eliminar Transacción"
        message={`¿Estás seguro de que deseas eliminar esta transacción?\n\nDescripción: ${confirmDialog.transactionDescription}\nMonto: ${formatCurrency(confirmDialog.transactionAmount)}\n\nEsta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        type="danger"
        onConfirm={() => {
          setConfirmDialog({ ...confirmDialog, isOpen: false });
          confirmDelete();
        }}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
      />

      {/* Alert Dialog */}
      <AlertDialog
        isOpen={alertDialog.isOpen}
        title={alertDialog.title}
        message={alertDialog.message}
        type={alertDialog.type}
        onClose={() => setAlertDialog({ ...alertDialog, isOpen: false })}
      />
    </div>
  );
}
