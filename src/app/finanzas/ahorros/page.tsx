"use client";

import { useCallback } from "react";
import Link from "next/link";
import { Icon, UndoToastStack } from "@/components/ui";
import { iconsMap, fmtEUR } from "@/lib";
import { GoalCard, AssignFundsModal, AddGoalModal } from "@/features/finanzas/components";
import { useAhorros } from "@/features/finanzas/hooks/useAhorros";
import { useModalRoute } from "@/lib/useModalRoute";
import type { SavingsGoal } from "@/features/finanzas/types";

type GoalInput = Parameters<ReturnType<typeof useAhorros>["handleCreateGoal"]>[0];

export default function FinanzasAhorrosPage() {
  const {
    loading, goals, accounts, stats,
    pinWarning,
    editingGoal,
    selectedGoal,
    openGoalModal, closeGoalModal, closeAssignModal,
    handleCreateGoal, handleEditGoal,
    handleAssignFunds: _assignFunds, handleSubmitFunds,
    handleToggleComplete, handleTogglePin, handleDelete,
    pendingDeletes, undoDelete,
  } = useAhorros();

  const {
    totalTarget, totalAccumulated, totalRemaining,
    completedCount, overallPct, canPin,
    activeGoals, completedGoals,
  } = stats;

  const goalRoute   = useModalRoute("meta");
  const assignRoute = useModalRoute("asignar");

  const openGoal = useCallback((goal?: SavingsGoal) => {
    openGoalModal(goal);
    goalRoute.open(goal ? { id: goal.id } : undefined);
  }, [openGoalModal, goalRoute]);

  const closeGoal = useCallback(() => {
    closeGoalModal();
    goalRoute.close();
  }, [closeGoalModal, goalRoute]);

  const onGoalSubmit = useCallback(async (data: GoalInput) => {
    await (editingGoal ? handleEditGoal(data) : handleCreateGoal(data));
    closeGoal();
  }, [editingGoal, handleEditGoal, handleCreateGoal, closeGoal]);

  const handleAssignFunds = useCallback((goalId: string) => {
    _assignFunds(goalId);
    assignRoute.open({ id: goalId });
  }, [_assignFunds, assignRoute]);

  const closeAssign = useCallback(() => {
    closeAssignModal();
    assignRoute.close();
  }, [closeAssignModal, assignRoute]);

  const onAssignSubmit = useCallback(
    async (goalId: string, accountId: string, amount: number) => {
      await handleSubmitFunds(goalId, accountId, amount);
      closeAssign();
    },
    [handleSubmitFunds, closeAssign],
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Ahorros</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Objetivos de ahorro compartidos</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/finanzas/distribuidor"
            className="flex items-center gap-2 px-3 py-2 border border-zinc-700 text-zinc-400 text-xs font-medium rounded-lg hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
          >
            <Icon name={iconsMap.distribuidor} size={13} />
            Repartir ingresos
          </Link>
          <button
            onClick={() => openGoal()}
            className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors"
          >
            <Icon name={iconsMap.add} size={13} />
            Nuevo objetivo
          </button>
        </div>
      </div>

      {!loading && goals.length > 0 && (
        <div className="grid grid-cols-4 gap-px bg-zinc-800/40 rounded-xl overflow-hidden max-w-3xl">
          <div className="bg-zinc-900 px-5 py-4">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Meta total</p>
            <p className="text-2xl font-bold font-mono text-zinc-100 tabular-nums">{fmtEUR(totalTarget)}</p>
          </div>
          <div className="bg-zinc-900 px-5 py-4">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Acumulado</p>
            <p className="text-2xl font-bold font-mono text-lime-400 tabular-nums">{fmtEUR(totalAccumulated)}</p>
            <p className="text-[10px] text-zinc-600 mt-1">{overallPct}%</p>
          </div>
          <div className="bg-zinc-900 px-5 py-4">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Falta</p>
            <p className="text-2xl font-bold font-mono text-zinc-300 tabular-nums">{fmtEUR(totalRemaining)}</p>
          </div>
          <div className="bg-zinc-900 px-5 py-4">
            <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Completados</p>
            <p className="text-2xl font-bold font-mono text-zinc-100 tabular-nums">
              {completedCount}
              <span className="text-sm text-zinc-500 font-medium ml-1">/ {goals.length}</span>
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-zinc-900 border border-zinc-800/60 rounded-xl h-56 animate-pulse" />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <div className="p-4 bg-zinc-800/50 rounded-2xl">
            <Icon name={iconsMap.goal} size={28} className="text-zinc-600" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-zinc-400">Sin objetivos de ahorro</p>
            <p className="text-xs text-zinc-600 mt-0.5">Crea tu primera meta para empezar</p>
          </div>
          <button onClick={() => openGoal()} className="text-xs text-lime-400 hover:text-lime-300 transition-colors mt-1">
            Crear primer objetivo →
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {activeGoals.length > 0 && (
            <div>
              {completedGoals.length > 0 && (
                <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-600 mb-3">En progreso</p>
              )}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {activeGoals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onAssignFunds={handleAssignFunds}
                    onToggleComplete={handleToggleComplete}
                    onEdit={openGoal}
                    onDelete={handleDelete}
                    onTogglePin={handleTogglePin}
                    canPin={canPin || goal.pinned}
                  />
                ))}
              </div>
            </div>
          )}

          {completedGoals.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-600 mb-3">Completados</p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {completedGoals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onAssignFunds={handleAssignFunds}
                    onToggleComplete={handleToggleComplete}
                    onEdit={openGoal}
                    onDelete={handleDelete}
                    onTogglePin={handleTogglePin}
                    canPin={canPin || goal.pinned}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <AddGoalModal
        isOpen={goalRoute.isOpen}
        onClose={closeGoal}
        onSubmit={onGoalSubmit}
        editingGoal={editingGoal}
      />

      {pinWarning && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-zinc-800 border border-amber-400/30 rounded-xl px-4 py-3 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Icon name="lucide:pin" size={15} className="text-amber-400 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-zinc-100">Límite alcanzado</p>
            <p className="text-[10px] text-zinc-500 mt-0.5">Máximo 5 objetivos fijados en el dashboard</p>
          </div>
        </div>
      )}

      <AssignFundsModal
        isOpen={assignRoute.isOpen}
        onClose={closeAssign}
        onSubmit={onAssignSubmit}
        goal={selectedGoal}
        accounts={accounts}
      />

      <UndoToastStack items={pendingDeletes} onUndo={undoDelete} />
    </div>
  );
}
