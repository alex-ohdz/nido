"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { cn } from "@/lib/utils";
import type { Transaction, Category, Account, Person } from "../../types";

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (transaction: Omit<Transaction, "id">) => void;
  accounts: Account[];
  categories: Category[];
  persons: Person[];
  editingTransaction?: Transaction;
}

const inputClass =
  "w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 transition-colors";

const labelClass = "block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5";

function localDateString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function AddTransactionModal({
  isOpen, onClose, onSubmit, accounts, categories, persons, editingTransaction,
}: AddTransactionModalProps) {
  const [date, setDate]               = useState(localDateString());
  const [type, setType]               = useState<"income" | "expense">("expense");
  const [account, setAccount]         = useState("");
  const [person, setPerson]           = useState("");
  const [category, setCategory]       = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount]           = useState("");
  const [note, setNote]               = useState("");
  const [salary, setSalary]           = useState(false);

  useEffect(() => {
    if (editingTransaction) {
      setDate(editingTransaction.date.slice(0, 10));
      setType(editingTransaction.type);
      setAccount(editingTransaction.account_id);
      setPerson(editingTransaction.person_id || "");
      setCategory(editingTransaction.category_id);
      setDescription(editingTransaction.description);
      setAmount(editingTransaction.amount.toString());
      const n = editingTransaction.note || "";
      setNote(n.replace("[RECURRING_SALARY]", "").trim());
      setSalary(n.includes("[RECURRING_SALARY]"));
    } else {
      setDate(localDateString());
      setType("expense");
      setAccount("");
      const def = persons.find((p) => p.is_default);
      setPerson(def?.id || persons[0]?.id || "");
      setCategory("");
      setDescription("");
      setAmount("");
      setNote("");
      setSalary(false);
    }
  }, [editingTransaction, isOpen, persons]);

  const filteredCategories = categories.filter((c) => c.type === type || c.type === "both");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedCat = categories.find((c) => c.id === category);
    const finalDesc = description.trim() || selectedCat?.name || (type === "income" ? "Ingreso" : "Gasto");
    const [y, mo, d] = date.split("-").map(Number);
    const dateObj = new Date(y, mo - 1, d, 12, 0, 0);
    const finalNote = salary && type === "income" ? `[RECURRING_SALARY] ${note}`.trim() : note || null;

    onSubmit({
      user_id: "",
      date: dateObj.toISOString(),
      account_id: account,
      person_id: person || null,
      category_id: category,
      type,
      amount: parseFloat(amount),
      description: finalDesc,
      payment_method: null,
      status: "completed",
      note: finalNote,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-md mx-4 max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60 shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              {editingTransaction ? "Editar transacción" : "Nueva transacción"}
            </h2>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              {editingTransaction ? "Modifica los datos de la transacción" : "Registra un nuevo movimiento"}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors">
            <Icon name={iconsMap.close} size={16} className="text-zinc-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4 overflow-y-auto flex-1 min-h-0">

          {/* Tipo — toggle buttons */}
          <div>
            <label className={labelClass}>Tipo</label>
            <div className="flex gap-1 p-0.5 bg-zinc-800/50 rounded-lg">
              {(["expense", "income"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setType(t); setCategory(""); if (t === "expense") setSalary(false); }}
                  className={cn(
                    "flex-1 py-2 text-xs font-semibold rounded-md transition-colors",
                    type === t
                      ? t === "income"
                        ? "bg-lime-400/10 text-lime-400"
                        : "bg-red-400/10 text-red-400"
                      : "text-zinc-600 hover:text-zinc-400"
                  )}
                >
                  {t === "income" ? "Ingreso" : "Gasto"}
                </button>
              ))}
            </div>
          </div>

          {/* Salario recurrente */}
          {type === "income" && (
            <div
              onClick={() => setSalary(!salary)}
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors",
                salary
                  ? "bg-lime-400/5 border-lime-400/20"
                  : "bg-zinc-800/40 border-zinc-700/50 hover:border-zinc-600"
              )}
            >
              <div className={cn(
                "w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors",
                salary ? "bg-lime-400 border-lime-400" : "border-zinc-600"
              )}>
                {salary && <span className="w-2 h-2 bg-zinc-950 rounded-sm" />}
              </div>
              <div className="flex items-center gap-2">
                <Icon name={iconsMap.repeat} size={13} className={salary ? "text-lime-400" : "text-zinc-500"} />
                <span className={cn("text-xs font-medium", salary ? "text-lime-400" : "text-zinc-500")}>
                  Salario / Nómina recurrente
                </span>
              </div>
            </div>
          )}

          <div>
            <label className={labelClass}>Fecha</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Cuenta</label>
            <select value={account} onChange={(e) => setAccount(e.target.value)} required className={inputClass}>
              <option value="">Seleccionar cuenta</option>
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Persona</label>
              <select value={person} onChange={(e) => setPerson(e.target.value)} className={inputClass}>
                <option value="">Sin asignar</option>
                {persons.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Categoría</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} required className={inputClass}>
                <option value="">Seleccionar</option>
                {filteredCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Descripción <span className="normal-case text-zinc-700">(opcional)</span></label>
            <input
              type="text" value={description} onChange={(e) => setDescription(e.target.value)}
              className={inputClass} placeholder="Automático si se deja vacío"
            />
          </div>

          <div>
            <label className={labelClass}>Monto (€)</label>
            <input
              type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)}
              required className={inputClass} placeholder="0.00"
            />
          </div>

          <div>
            <label className={labelClass}>Nota <span className="normal-case text-zinc-700">(opcional)</span></label>
            <textarea
              value={note} onChange={(e) => setNote(e.target.value)} rows={2}
              className={`${inputClass} resize-none`} placeholder="Información adicional…"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-sm rounded-lg hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-sm font-semibold rounded-lg transition-colors"
            >
              {editingTransaction ? "Guardar cambios" : "Añadir transacción"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
