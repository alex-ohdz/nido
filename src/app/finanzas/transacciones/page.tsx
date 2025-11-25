"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TransactionsTable,
  FiltersBar,
  AddTransactionModal,
} from "@/features/finanzas";
import { getTransactions, createTransaction } from "@/features/finanzas/api/transactions";
import { getCategories } from "@/features/finanzas/api/categories";
import { getAccounts } from "@/features/finanzas/api/accounts";
import { useAuth } from "@/contexts/AuthContext";
import type { Transaction, Category, Account, TransactionInsert } from "@/features/finanzas/types";

export default function FinanzasTransaccionesPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    month: "all",
    category: "all",
    person: "all",
    searchText: "",
  });

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    const [txData, catData, accData] = await Promise.all([
      getTransactions(user.id),
      getCategories(user.id),
      getAccounts(user.id)
    ]);
    if (txData) setTransactions(txData);
    if (catData) setCategories(catData);
    if (accData) setAccounts(accData);
    setLoading(false);
  };

  const handleAddTransaction = async (newTx: Omit<Transaction, "id">) => {
    if (!user) return;
    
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
            />
          )}
        </CardContent>
      </Card>

      {/* Modal */}
      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddTransaction}
        accounts={accounts}
        categories={categories}
      />
    </div>
  );
}
