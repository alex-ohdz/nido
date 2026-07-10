"use client";

import { useCallback } from "react";
import { Icon } from "@/components/ui";
import { iconsMap, fmtEUR } from "@/lib";
import { BudgetCard, AddBudgetModal, PresupuestoSkeleton } from "@/features/finanzas/components";
import { usePresupuesto } from "@/features/finanzas/hooks/usePresupuesto";
import { useModalRoute } from "@/lib/useModalRoute";

export default function FinanzasPresupuestoPage() {
  const {
    loading, budgets, categories, month, monthLabel,
    duplicating,
    stats: { totalLimit, totalSpent, totalRemaining, usedPct, exceeded, warning, usedCategoryIds, isCurrentMonth },
    goToPrev, goToNext, goToToday,
    handleCreate, handleUpdateLimit, handleDelete, handleDuplicate,
  } = usePresupuesto();

  const presupRoute = useModalRoute("nuevo-presupuesto");

  const onPresupSubmit = useCallback(async (categoryId: string, monthlyLimit: number) => {
    await handleCreate(categoryId, monthlyLimit);
    presupRoute.close();
  }, [handleCreate, presupRoute]);

  if (loading) return <PresupuestoSkeleton />;

  return (
    <div className="space-y-5">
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
            onClick={() => presupRoute.open()}
            className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors"
          >
            <Icon name={iconsMap.add} size={13} />
            Nuevo presupuesto
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={goToPrev}
          className="p-1.5 hover:bg-zinc-800 border border-zinc-700 rounded-lg transition-colors"
        >
          <Icon name={iconsMap.chevronLeft} size={14} className="text-zinc-400" />
        </button>
        <p className="text-sm font-medium text-zinc-200 capitalize min-w-40 text-center">{monthLabel}</p>
        <button
          onClick={goToNext}
          className="p-1.5 hover:bg-zinc-800 border border-zinc-700 rounded-lg transition-colors"
        >
          <Icon name={iconsMap.chevronRight} size={14} className="text-zinc-400" />
        </button>
        {!isCurrentMonth && (
          <button
            onClick={goToToday}
            className="text-[10px] text-lime-400 hover:text-lime-300 transition-colors ml-1"
          >
            Hoy
          </button>
        )}
      </div>

      {budgets.length > 0 && (
        <div className="grid grid-cols-3 gap-px bg-zinc-800/40 rounded-xl overflow-hidden max-w-2xl">
          <div className="bg-zinc-900 px-5 py-4">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Presupuesto</p>
            <p className="text-2xl font-bold font-mono text-zinc-100 tabular-nums">{fmtEUR(totalLimit)}</p>
          </div>
          <div className="bg-zinc-900 px-5 py-4">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Gastado</p>
            <p className="text-2xl font-bold font-mono text-red-400 tabular-nums">{fmtEUR(totalSpent)}</p>
            <p className="text-[10px] text-zinc-600 mt-1">{usedPct}% del total</p>
          </div>
          <div className="bg-zinc-900 px-5 py-4">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Disponible</p>
            <p className={`text-2xl font-bold font-mono tabular-nums ${totalRemaining >= 0 ? "text-lime-400" : "text-red-400"}`}>
              {fmtEUR(totalRemaining)}
            </p>
          </div>
        </div>
      )}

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

      {budgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-2">
          <p className="text-xs text-zinc-500">No hay presupuestos para este mes.</p>
          <button
            onClick={() => presupRoute.open()}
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
        isOpen={presupRoute.isOpen}
        onClose={presupRoute.close}
        onSubmit={onPresupSubmit}
        categories={categories}
        month={month}
        usedCategoryIds={usedCategoryIds}
      />
    </div>
  );
}
