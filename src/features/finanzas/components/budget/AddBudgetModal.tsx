"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { Category } from "../../types";

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (categoryId: string, monthlyLimit: number) => void;
  categories: Category[];
  month: string;          // "2026-06-01"
  usedCategoryIds: string[];
}

const inputClass =
  "w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 transition-colors";

const labelClass = "block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5";

export function AddBudgetModal({
  isOpen, onClose, onSubmit, categories, month, usedCategoryIds,
}: AddBudgetModalProps) {
  const [categoryId, setCategoryId] = useState("");
  const [limit, setLimit]           = useState("");

  useEffect(() => {
    if (isOpen) { setCategoryId(""); setLimit(""); }
  }, [isOpen]);

  const available = categories.filter(
    (c) => (c.type === "expense" || c.type === "both") && !usedCategoryIds.includes(c.id)
  );

  const [y, mo] = month.slice(0, 7).split("-").map(Number);
  const monthName = new Date(y, mo - 1, 1).toLocaleDateString("es-ES", { month: "long", year: "numeric" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const l = parseFloat(limit);
    if (!categoryId || isNaN(l) || l <= 0) return;
    onSubmit(categoryId, l);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-sm mx-4">

        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Nuevo presupuesto</h2>
            <p className="text-[10px] text-zinc-500 mt-0.5 capitalize">{monthName}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors">
            <Icon name={iconsMap.close} size={16} className="text-zinc-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className={labelClass}>Categoría</label>
            {available.length === 0 ? (
              <p className="text-xs text-zinc-500 py-2">
                Todas las categorías ya tienen presupuesto este mes.
              </p>
            ) : (
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required className={inputClass}>
                <option value="">Seleccionar categoría</option>
                {available.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className={labelClass}>Límite mensual (€)</label>
            <input
              type="number" step="0.01" min="0.01" value={limit}
              onChange={(e) => setLimit(e.target.value)} required
              className={inputClass} placeholder="0.00"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-sm rounded-lg hover:bg-zinc-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit" disabled={available.length === 0}
              className="flex-1 px-4 py-2.5 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-sm font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Añadir
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
