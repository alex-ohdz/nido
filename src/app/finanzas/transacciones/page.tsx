"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TransactionsTable,
  FiltersBar,
  AddTransactionModal,
} from "@/features/finanzas";
import { mockTransactions, mockCategories, mockAccounts } from "@/features/finanzas/data";
import type { Transaction } from "@/features/finanzas/types";

export default function FinanzasTransaccionesPage() {
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    month: "all",
    category: "all",
    person: "all",
    searchText: "",
  });

  const handleAddTransaction = (newTx: Omit<Transaction, "id">) => {
    const transaction: Transaction = {
      id: String(Date.now()),
      ...newTx,
    };
    setTransactions([transaction, ...transactions]);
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
      const account = mockAccounts.find((a) => a.id === tx.account);
      const category = mockCategories.find((c) => c.id === tx.category);

      return [
        new Date(tx.date).toLocaleDateString("es-ES"),
        account?.name || "",
        tx.person,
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
            className="flex items-center gap-2 px-3 tracking-wide bg-sky-600 hover:bg-sky-700 text-slate-950 font-medium text-sm rounded-lg"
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
      <FiltersBar filters={filters} categories={mockCategories} onFilterChange={setFilters} />

      {/* Tabla */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Transacciones</CardTitle>
          <CardDescription>{transactions.length} transacciones registradas</CardDescription>
        </CardHeader>
        <CardContent>
          <TransactionsTable
            transactions={transactions}
            categories={mockCategories}
            accounts={mockAccounts}
            filters={filters}
          />
        </CardContent>
      </Card>

      {/* Modal */}
      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddTransaction}
        accounts={mockAccounts}
        categories={mockCategories}
      />
    </div>
  );
}
