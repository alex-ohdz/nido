"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Icon } from "@/components/ui";
import { iconsMap, fmtEUR } from "@/lib";
import { GoalCard, AssignFundsModal, AddGoalModal } from "@/features/finanzas/components";
import {
  getSavingsGoals,
  addFundsToGoal,
  createSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,
} from "@/features/finanzas/api/goals";
import { getAccounts } from "@/features/finanzas/api/accounts";
import { useAuth } from "@/contexts/AuthContext";
import type { SavingsGoal, Account } from "@/features/finanzas/types";

const MAX_PINS = 5;

export default function FinanzasAhorrosPage() {
  const { user } = useAuth();

  const [goals,    setGoals]    = useState<SavingsGoal[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading,  setLoading]  = useState(true);

  const [pinWarning,      setPinWarning]      = useState(false);
  const [goalModalOpen,   setGoalModalOpen]   = useState(false);
  const [editingGoal,     setEditingGoal]     = useState<SavingsGoal | undefined>(undefined);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedGoal,    setSelectedGoal]    = useState<SavingsGoal | null>(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [goalsData, accountsData] = await Promise.all([
        getSavingsGoals(user.id),
        getAccounts(user.id),
      ]);
      setGoals(goalsData ?? []);
      setAccounts(accountsData ?? []);
    } catch (err) {
      console.error("[ahorros] loadData failed:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCreateGoal = async (
    data: Omit<SavingsGoal, "id" | "user_id" | "accumulated" | "completed" | "completed_at" | "pinned" | "created_at" | "updated_at">
  ) => {
    if (!user) return;
    await createSavingsGoal(user.id, data);
    await loadData();
  };

  const handleEditGoal = async (
    data: Omit<SavingsGoal, "id" | "user_id" | "accumulated" | "completed" | "completed_at" | "pinned" | "created_at" | "updated_at">
  ) => {
    if (!editingGoal) return;
    await updateSavingsGoal(editingGoal.id, data);
    setEditingGoal(undefined);
    await loadData();
  };

  const handleAssignFunds = (goalId: string) => {
    const goal = goals.find((g) => g.id === goalId);
    if (goal) { setSelectedGoal(goal); setAssignModalOpen(true); }
  };

  const handleSubmitFunds = async (goalId: string, accountId: string, amount: number) => {
    if (!user) return;
    await addFundsToGoal(user.id, goalId, accountId, amount);
    await loadData();
  };

  const handleToggleComplete = async (goalId: string) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;
    await updateSavingsGoal(goalId, { completed: !goal.completed });
    await loadData();
  };

  const handleTogglePin = async (goalId: string) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;
    const pinnedCount = goals.filter((g) => g.pinned).length;
    if (!goal.pinned && pinnedCount >= MAX_PINS) {
      setPinWarning(true);
      setTimeout(() => setPinWarning(false), 3500);
      return;
    }
    await updateSavingsGoal(goalId, { pinned: !goal.pinned });
    await loadData();
  };

  const handleDelete = async (goalId: string) => {
    await deleteSavingsGoal(goalId);
    await loadData();
  };

  const openGoalModal = (goal?: SavingsGoal) => {
    setEditingGoal(goal);
    setGoalModalOpen(true);
  };

  const {
    totalTarget, totalAccumulated, totalRemaining,
    completedCount, overallPct, canPin,
    activeGoals, completedGoals,
  } = useMemo(() => {
    let totalTarget = 0, totalAccumulated = 0, completedCount = 0, pinnedCount = 0;
    const activeGoals: SavingsGoal[] = [], completedGoals: SavingsGoal[] = [];
    for (const g of goals) {
      totalTarget      += g.target ?? 0;
      totalAccumulated += g.accumulated;
      if (g.completed) { completedCount++; completedGoals.push(g); }
      else activeGoals.push(g);
      if (g.pinned) pinnedCount++;
    }
    return {
      totalTarget,
      totalAccumulated,
      totalRemaining: totalTarget - totalAccumulated,
      completedCount,
      overallPct: totalTarget > 0 ? Math.round((totalAccumulated / totalTarget) * 100) : 0,
      canPin:     pinnedCount < MAX_PINS,
      activeGoals,
      completedGoals,
    };
  }, [goals]);

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Ahorros</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Objetivos de ahorro compartidos</p>
        </div>
        <button
          onClick={() => openGoalModal()}
          className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors"
        >
          <Icon name={iconsMap.add} size={13} />
          Nuevo objetivo
        </button>
      </div>

      {/* Stats */}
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

      {/* Goals */}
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
          <button onClick={() => openGoalModal()} className="text-xs text-lime-400 hover:text-lime-300 transition-colors mt-1">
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
                    onEdit={openGoalModal}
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
                    onEdit={openGoalModal}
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
        isOpen={goalModalOpen}
        onClose={() => { setGoalModalOpen(false); setEditingGoal(undefined); }}
        onSubmit={editingGoal ? handleEditGoal : handleCreateGoal}
        editingGoal={editingGoal}
      />

      {/* Pin limit toast */}
      {pinWarning && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-zinc-800 border border-amber-400/30 rounded-xl px-4 py-3 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Icon name="lucide:pin" size={15} className="text-amber-400 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-zinc-100">Límite alcanzado</p>
            <p className="text-[10px] text-zinc-500 mt-0.5">Máximo {MAX_PINS} objetivos fijados en el dashboard</p>
          </div>
        </div>
      )}

      <AssignFundsModal
        isOpen={assignModalOpen}
        onClose={() => { setAssignModalOpen(false); setSelectedGoal(null); }}
        onSubmit={handleSubmitFunds}
        goal={selectedGoal}
        accounts={accounts}
      />
    </div>
  );
}
