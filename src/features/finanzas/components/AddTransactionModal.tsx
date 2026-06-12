"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { Transaction, Category, Account, Person } from "../types";

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (transaction: Omit<Transaction, "id">) => void;
  accounts: Account[];
  categories: Category[];
  persons: Person[];
  editingTransaction?: Transaction;
}

export function AddTransactionModal({
  isOpen,
  onClose,
  onSubmit,
  accounts,
  categories,
  persons,
  editingTransaction,
}: AddTransactionModalProps) {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [account, setAccount] = useState("");
  const [person, setPerson] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [description, setDescription] = useState("");
  const [isRecurringSalary, setIsRecurringSalary] = useState(false);

  // Populate form when editing
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    if (editingTransaction) {
      setDate(editingTransaction.date);
      setAccount(editingTransaction.account_id);
      setPerson(editingTransaction.person_id || "");
      setCategory(editingTransaction.category_id);
      setType(editingTransaction.type);
      setAmount(editingTransaction.amount.toString());
      const noteText = editingTransaction.note || "";
      setNote(noteText.replace("[RECURRING_SALARY]", "").trim());
      setDescription(editingTransaction.description);
      setIsRecurringSalary(noteText.includes("[RECURRING_SALARY]"));
    } else {
      // Reset form for new transaction
      setDate(new Date().toISOString().split("T")[0]);
      setAccount("");
      // Set default person if exists
      const defaultPerson = persons.find(p => p.is_default);
      setPerson(defaultPerson?.id || (persons[0]?.id || ""));
      setCategory("");
      setType("expense");
      setAmount("");
      setNote("");
      setDescription("");
      setIsRecurringSalary(false);
    }
  }, [editingTransaction, isOpen, persons]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get category name for description
    const selectedCategory = categories.find(c => c.id === category);
    const finalDescription = description.trim() || selectedCategory?.name || `${type === 'income' ? 'Ingreso' : 'Gasto'} - ${new Date(date).toLocaleDateString('es-ES')}`;
    
    // Convert date string to ISO timestamp
    const dateObj = new Date(date);
    dateObj.setHours(12, 0, 0, 0); // Set to noon to avoid timezone issues
    
    // Add recurring salary marker to note if checked
    const finalNote = isRecurringSalary && type === 'income' 
      ? `[RECURRING_SALARY] ${note}`.trim() 
      : note || null;
    
    onSubmit({
      user_id: "mock-user",
      date: dateObj.toISOString(),
      account_id: account,
      person_id: person || null,
      category_id: category,
      type,
      amount: parseFloat(amount),
      description: finalDescription,
      payment_method: null,
      status: "completed",
      note: finalNote,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    // Reset form
    setDate(new Date().toISOString().split("T")[0]);
    setAccount("");
    const defaultPerson = persons.find(p => p.is_default);
    setPerson(defaultPerson?.id || (persons[0]?.id || ""));
    setCategory("");
    setType("expense");
    setAmount("");
    setNote("");
    setDescription("");
    setIsRecurringSalary(false);
    onClose();
  };

  const filteredCategories = categories.filter(
    (cat) => cat.type === type || cat.type === "both"
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            {editingTransaction ? "Editar Transacción" : "Añadir Transacción"}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <Icon name={iconsMap.close} size={24} className="text-slate-600 dark:text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Fecha
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Tipo
            </label>
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value as "income" | "expense");
                setCategory("");
                // Reset recurring salary if changing to expense
                if (e.target.value === "expense") {
                  setIsRecurringSalary(false);
                }
              }}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="expense">Gasto</option>
              <option value="income">Ingreso</option>
            </select>
          </div>

          {/* Recurring Salary Checkbox - Only for income */}
          {type === "income" && (
            <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <input
                type="checkbox"
                id="isRecurringSalary"
                checked={isRecurringSalary}
                onChange={(e) => setIsRecurringSalary(e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <label 
                htmlFor="isRecurringSalary" 
                className="text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer flex items-center gap-2"
              >
                <Icon name={iconsMap.repeat} size={16} className="text-blue-600 dark:text-blue-400" />
                Marcar como Salario/Nómina Recurrente
              </label>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Cuenta
            </label>
            <select
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              required
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="">Seleccionar cuenta</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Persona
            </label>
            <select
              value={person}
              onChange={(e) => setPerson(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="">Sin asignar</option>
              {persons.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Categoría
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="">Seleccionar categoría</option>
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Descripción
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Automático basado en categoría (opcional)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Monto
            </label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Nota (opcional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Descripción adicional..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors"
            >
              {editingTransaction ? "Guardar cambios" : "Añadir transacción"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
