"use client";

import { useState, useEffect, useCallback } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { BudgetCard } from "@/features/finanzas/components";
import { AddBudgetModal } from "@/features/finanzas/components/AddBudgetModal";
import {
  getBudgetsByMonth,
  createBudget,
  updateBudget,
  deleteBudget,
} from "@/features/finanzas/api/budgets";
import { getCategories } from "@/features/finanzas/api/categories";
import { useAuth } from "@/contexts/AuthContext";
import type { Budget, Category } from "@/features/finanzas/types";

const fmt = (v: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

function monthKey(y: number, m: number) {
  return `${y}-${String(m).padStart(2, "0")}-01`;
}

function monthLabel(key: string) {
  const [y, mo] = key.split("-").map(Number);
  return new Date(y, mo - 1, 1).toLocaleDateString("es-ES", { month: "long", year: "numeric" });
}

function prevMonth(key: string): string {
  const [y, mo] = key.split("-").map(Number);
  return mo === 1 ? monthKey(y - 1, 12) : monthKey(y, mo - 1);
}

function nextMonth(key: string): string {
  const [y, mo] = key.split("-").map(Number);
  return mo === 12 ? monthKey(y + 1, 1) : monthKey(y, mo + 1);
}

export default function FinanzasPresupuestoPage() {
  const { user } = useAuth();

  const now = new Date();
  const [month, setMonth] = useState(monthKey(now.getFullYear(), now.getMonth() + 1));

  const [budgets, setBudgets]       = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading]       = useState(true);
  const [modalOpen, setModalOpen]   = useState(false);
  const [duplicating, setDuplicating] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [budgetData, catData] = await Promise.all([
      getBudgetsByMonth(user.id, month),
      getCategories(user.id),
    ]);
    if (budgetData) setBudgets(budgetData);
    if (catData)    setCategories(catData);
    setLoading(false);
  }, [user, month]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCreate = async (categoryId: string, monthlyLimit: number) => {
    if (!user) return;
    await createBudget(user.id, { category_id: categoryId, month, monthly_limit: monthlyLimit, spent: 0 });
    await loadData();
  };

  const handleUpdateLimit = async (budgetId: string, newLimit: number) => {
    await updateBudget(budgetId, { monthly_limit: newLimit });
    await loadData();
  };

  const handleDelete = async (budgetId: string) => {
    await deleteBudget(budgetId);
    await loadData();
  };

  const handleDuplicate = async () => {
    if (!user || duplicating) return;
    setDuplicating(true);
    try {
      const prev = prevMonth(month);
      const prevBudgets = await getBudgetsByMonth(user.id, prev);
      const usedIds = new Set(budgets.map((b) => b.category_id));
      const toCreate = (prevBudgets || []).filter((b) => !usedIds.has(b.category_id));
      await Promise.all(
        toCreate.map((b) =>
          createBudget(user.id, {
            category_id: b.category_id,
            month,
            monthly_limit: b.monthly_limit,
            spent: 0,
          })
        )
      );
      await loadData();
    } finally {
      setDuplicating(false);
    }
  };

  const totalLimit     = budgets.reduce((s, b) => s + b.monthly_limit, 0);
  const totalSpent     = budgets.reduce((s, b) => s + b.spent, 0);
  const totalRemaining = totalLimit - totalSpent;
  const usedPct        = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;

  const exceeded = budgets.filter((b) => b.status === "exceeded");
  const warning  = budgets.filter((b) => b.status === "warning");

  const usedCategoryIds = budgets.map((b) => b.category_id);

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Presupuestos</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Control de gastos por categoría</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleDuplicate}
            disabled={duplicating}
            className="flex items-center gap-2 px-3 py-2 border border-zinc-700 text-zinc-400 text-xs font-medium rounded-lg hover:bg-zinc-800 hover:text-zinc-200 transition-colors disabled:opacity-40"
            title="Copiar categorías y límites del mes anterior"
          >
            <Icon name={iconsMap.copy} size={13} />
            {duplicating ? "Duplicando…" : "Duplicar mes anterior"}
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors"
          >
            <Icon name={iconsMap.add} size={13} />
            Nuevo presupuesto
          </button>
        </div>
      </div>

      {/* Selector de mes */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMonth(prevMonth(month))}
          className="p-1.5 hover:bg-zinc-800 border border-zinc-700 rounded-lg transition-colors"
        >
          <Icon name={iconsMap.chevronLeft} size={14} className="text-zinc-400" />
        </button>
        <p className="text-sm font-medium text-zinc-200 capitalize min-w-40 text-center">
          {monthLabel(month)}
        </p>
        <button
          onClick={() => setMonth(nextMonth(month))}
          className="p-1.5 hover:bg-zinc-800 border border-zinc-700 rounded-lg transition-colors"
        >
          <Icon name={iconsMap.chevronRight} size={14} className="text-zinc-400" />
        </button>
        {month !== monthKey(now.getFullYear(), now.getMonth() + 1) && (
          <button
            onClick={() => setMonth(monthKey(now.getFullYear(), now.getMonth() + 1))}
            className="text-[10px] text-lime-400 hover:text-lime-300 transition-colors ml-1"
          >
            Hoy
          </button>
        )}
      </div>

      {/* Stats */}
      {!loading && budgets.length > 0 && (
        <div className="grid grid-cols-3 gap-px bg-zinc-800/40 rounded-xl overflow-hidden max-w-2xl">
          <div className="bg-zinc-900 px-5 py-4">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Presupuesto</p>
            <p className="text-2xl font-bold font-mono text-zinc-100 tabular-nums">{fmt(totalLimit)}</p>
          </div>
          <div className="bg-zinc-900 px-5 py-4">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Gastado</p>
            <p className="text-2xl font-bold font-mono text-red-400 tabular-nums">{fmt(totalSpent)}</p>
            <p className="text-[10px] text-zinc-600 mt-1">{usedPct}% del total</p>
          </div>
          <div className="bg-zinc-900 px-5 py-4">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Disponible</p>
            <p className={`text-2xl font-bold font-mono tabular-nums ${totalRemaining >= 0 ? "text-lime-400" : "text-red-400"}`}>
              {fmt(totalRemaining)}
            </p>
          </div>
        </div>
      )}

      {/* Alertas */}
      {(exceeded.length > 0 || warning.length > 0) && (
        <div className="flex flex-col gap-2">
          {exceeded.length > 0 && (
            <div className="flex items-center gap-3 px-4 py-3 bg-red-400/5 border border-red-400/20 rounded-lg">
              <Icon name={iconsMap.alertCircle} size={14} className="text-red-400 shrink-0" />
              <div className="flex items-baseline gap-2 min-w-0">
                <p className="text-xs font-semibold text-red-400 shrink-0">Excedidos</p>
                <p className="text-xs text-zinc-500 truncate">
                  {exceeded.map((b) => categories.find((c) => c.id === b.category_id)?.name).filter(Boolean).join(", ")}
                </p>
              </div>
            </div>
          )}
          {warning.length > 0 && (
            <div className="flex items-center gap-3 px-4 py-3 bg-amber-400/5 border border-amber-400/20 rounded-lg">
              <Icon name={iconsMap.alertTriangle} size={14} className="text-amber-400 shrink-0" />
              <div className="flex items-baseline gap-2 min-w-0">
                <p className="text-xs font-semibold text-amber-400 shrink-0">En riesgo</p>
                <p className="text-xs text-zinc-500 truncate">
                  {warning.map((b) => categories.find((c) => c.id === b.category_id)?.name).filter(Boolean).join(", ")}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Grid de cards */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-zinc-900 border border-zinc-800/60 rounded-xl h-44 animate-pulse" />
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-2">
          <p className="text-xs text-zinc-500">No hay presupuestos para este mes.</p>
          <button
            onClick={() => setModalOpen(true)}
            className="text-xs text-lime-400 hover:text-lime-300 transition-colors"
          >
            Crear primer presupuesto →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              category={categories.find((c) => c.id === budget.category_id)}
              onUpdateLimit={handleUpdateLimit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <AddBudgetModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
        categories={categories}
        month={month}
        usedCategoryIds={usedCategoryIds}
      />
    </div>
  );
}
