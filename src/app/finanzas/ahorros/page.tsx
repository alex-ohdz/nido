"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { GoalCard, AssignFundsModal } from "@/features/finanzas";
import { getSavingsGoals, addFundsToGoal, updateSavingsGoal, deleteSavingsGoal } from "@/features/finanzas/api/goals";
import { getAccounts, getTotalBalance } from "@/features/finanzas/api/accounts";
import { useAuth } from "@/contexts/AuthContext";
import type { SavingsGoal, Account } from "@/features/finanzas/types";

export default function FinanzasAhorrosPage() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [totalBalance, setTotalBalance] = useState<number>(0);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [completedGoals, setCompletedGoals] = useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    const [goalsData, balance, accountsData] = await Promise.all([
      getSavingsGoals(user.id),
      getTotalBalance(user.id),
      getAccounts(user.id)
    ]);
    if (goalsData) {
      setGoals(goalsData);
      const completed = new Set(goalsData.filter(g => g.completed).map(g => g.id));
      setCompletedGoals(completed);
    }
    if (balance !== null) setTotalBalance(balance);
    if (accountsData) setAccounts(accountsData);
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleAssignFunds = (goalId: string) => {
    const goal = goals.find((g) => g.id === goalId);
    if (goal) {
      setSelectedGoal(goal);
      setIsModalOpen(true);
    }
  };

  const handleSubmitFunds = async (goalId: string, amount: number) => {
    if (!user || accounts.length === 0) return;
    // Use first active account or wallet/savings account
    const defaultAccount = accounts.find(a => a.type === 'wallet' || a.type === 'savings') || accounts[0];
    const success = await addFundsToGoal(user.id, goalId, defaultAccount.id, amount);
    if (success) {
      await loadData();
    }
  };

  const handleToggleComplete = async (goalId: string) => {
    if (!user) return;
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;
    
    const newCompleted = !goal.completed;
    const success = await updateSavingsGoal(goalId, { completed: newCompleted });
    
    if (success) {
      const newCompletedSet = new Set(completedGoals);
      if (newCompleted) {
        newCompletedSet.add(goalId);
      } else {
        newCompletedSet.delete(goalId);
      }
      setCompletedGoals(newCompletedSet);
      await loadData();
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (!user) return;
    try {
      await deleteSavingsGoal(goalId);
      await loadData();
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  // Calcular totales
  const totalTarget = goals.reduce((sum, g) => sum + g.target, 0);
  const totalAccumulated = goals.reduce((sum, g) => sum + g.accumulated, 0);
  const totalRemaining = totalTarget - totalAccumulated;
  const completedCount = completedGoals.size;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Ahorros y Objetivos</h1>
          <p className="text-slate-600 dark:text-slate-400">Gestión de metas de ahorro compartidas</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors">
          <Icon name={iconsMap.add} size={18} />
          Nuevo Objetivo
        </button>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
            Hucha Disponible
          </p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            {formatCurrency(totalBalance)}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Meta Total</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {formatCurrency(totalTarget)}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Acumulado</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            {formatCurrency(totalAccumulated)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {Math.round((totalAccumulated / totalTarget) * 100)}% del total
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
            Falta Ahorrar
          </p>
          <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {formatCurrency(totalRemaining)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {completedCount}/{goals.length} completados
          </p>
        </div>
      </div>

      {/* Objetivos */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Mis Objetivos</h2>
        {loading ? (
          <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-12 text-center">
            <p className="text-slate-600 dark:text-slate-400">Cargando objetivos...</p>
          </div>
        ) : goals.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 p-12 text-center">
            <Icon
              name={iconsMap.goal}
              size={40}
              className="mx-auto text-slate-400 dark:text-slate-500 mb-4"
            />
            <p className="text-slate-600 dark:text-slate-400">
              No hay objetivos de ahorro. Crea uno para comenzar.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {goals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                isCompleted={completedGoals.has(goal.id)}
                onAssignFunds={handleAssignFunds}
                onToggleComplete={handleToggleComplete}
                onDelete={handleDeleteGoal}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <AssignFundsModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedGoal(null);
        }}
        onSubmit={handleSubmitFunds}
        goal={selectedGoal}
        availableBalance={totalBalance}
      />
    </div>
  );
}
