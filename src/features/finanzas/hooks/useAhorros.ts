"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useHousehold } from "@/contexts";
import {
  getSavingsGoals,
  addFundsToGoal,
  createSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,
} from "@/features/finanzas/api/goals";
import { getAccounts } from "@/features/finanzas/api/accounts";
import { qk } from "@/lib/queryKeys";
import type { SavingsGoal, Account } from "@/features/finanzas/types";

const MAX_PINS = 5;
const DELETE_DELAY_MS = 5000;

export interface PendingGoalDelete {
  id: string;
  label: string;
}

export interface AhorrosStats {
  totalTarget:      number;
  totalAccumulated: number;
  totalRemaining:   number;
  completedCount:   number;
  overallPct:       number;
  canPin:           boolean;
  activeGoals:      SavingsGoal[];
  completedGoals:   SavingsGoal[];
}

export interface UseAhorrosReturn {
  loading:      boolean;
  goals:        SavingsGoal[];
  accounts:     Account[];
  stats:        AhorrosStats;
  pinWarning:   boolean;
  editingGoal:  SavingsGoal | undefined;
  selectedGoal: SavingsGoal | null;
  openGoalModal:    (goal?: SavingsGoal) => void;
  closeGoalModal:   () => void;
  closeAssignModal: () => void;
  handleCreateGoal:     (data: GoalInput) => Promise<void>;
  handleEditGoal:       (data: GoalInput) => Promise<void>;
  handleAssignFunds:    (goalId: string) => void;
  handleSubmitFunds:    (goalId: string, accountId: string, amount: number) => Promise<void>;
  handleToggleComplete: (goalId: string) => Promise<void>;
  handleTogglePin:      (goalId: string) => Promise<void>;
  handleDelete:         (goalId: string) => void;
  pendingDeletes:       PendingGoalDelete[];
  undoDelete:           (goalId: string) => void;
}

type GoalInput = Omit<SavingsGoal, "id" | "user_id" | "household_id" | "accumulated" | "completed" | "completed_at" | "pinned" | "created_at" | "updated_at">;

export function useAhorros(): UseAhorrosReturn {
  const { householdId } = useHousehold();
  const queryClient = useQueryClient();

  const [pinWarning,   setPinWarning]   = useState(false);
  const [editingGoal,  setEditingGoal]  = useState<SavingsGoal | undefined>();
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null);
  const [pendingDeletes, setPendingDeletes] = useState<PendingGoalDelete[]>([]);
  const deleteTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const timers = deleteTimers.current;
    return () => { timers.forEach((t) => clearTimeout(t)); };
  }, []);

  const { data: allGoals = [], isPending: l1 } = useQuery({
    queryKey: qk.goals(householdId),
    queryFn:  () => getSavingsGoals().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const pendingIds = useMemo(() => new Set(pendingDeletes.map((p) => p.id)), [pendingDeletes]);
  const goals = useMemo(() => allGoals.filter((g) => !pendingIds.has(g.id)), [allGoals, pendingIds]);

  const { data: accounts = [], isPending: l2 } = useQuery({
    queryKey: qk.accounts(householdId),
    queryFn:  () => getAccounts().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const loading = !householdId || l1 || l2;

  const stats = useMemo<AhorrosStats>(() => {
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

  const invalidateGoals = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: qk.goals(householdId) });
  }, [queryClient, householdId]);

  const openGoalModal = useCallback((goal?: SavingsGoal) => {
    setEditingGoal(goal);
  }, []);

  const closeGoalModal = useCallback(() => {
    setEditingGoal(undefined);
  }, []);

  const closeAssignModal = useCallback(() => {
    setSelectedGoal(null);
  }, []);

  const handleCreateGoal = useCallback(async (data: GoalInput) => {
    if (!householdId) return;
    await createSavingsGoal(householdId, data);
    invalidateGoals();
  }, [householdId, invalidateGoals]);

  const handleEditGoal = useCallback(async (data: GoalInput) => {
    if (!editingGoal) return;
    await updateSavingsGoal(editingGoal.id, data);
    setEditingGoal(undefined);
    invalidateGoals();
  }, [editingGoal, invalidateGoals]);

  const handleAssignFunds = useCallback((goalId: string) => {
    const goal = goals.find((g) => g.id === goalId);
    if (goal) setSelectedGoal(goal);
  }, [goals]);

  const handleSubmitFunds = useCallback(async (goalId: string, accountId: string, amount: number) => {
    if (!householdId) return;
    await addFundsToGoal(householdId, goalId, accountId, amount);
    invalidateGoals();
    void queryClient.invalidateQueries({ queryKey: qk.accounts(householdId) });
    void queryClient.invalidateQueries({ queryKey: qk.accountsActive(householdId) });
  }, [householdId, invalidateGoals, queryClient]);

  const handleToggleComplete = useCallback(async (goalId: string) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;
    await updateSavingsGoal(goalId, { completed: !goal.completed });
    invalidateGoals();
  }, [goals, invalidateGoals]);

  const handleTogglePin = useCallback(async (goalId: string) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;
    const pinnedCount = goals.filter((g) => g.pinned).length;
    if (!goal.pinned && pinnedCount >= MAX_PINS) {
      setPinWarning(true);
      setTimeout(() => setPinWarning(false), 3500);
      return;
    }
    await updateSavingsGoal(goalId, { pinned: !goal.pinned });
    invalidateGoals();
  }, [goals, invalidateGoals]);

  const handleDelete = useCallback((goalId: string) => {
    const label = allGoals.find((g) => g.id === goalId)?.name ?? "este objetivo";
    setPendingDeletes((prev) => [...prev, { id: goalId, label }]);
    const timer = setTimeout(async () => {
      deleteTimers.current.delete(goalId);
      setPendingDeletes((prev) => prev.filter((p) => p.id !== goalId));
      await deleteSavingsGoal(goalId);
      invalidateGoals();
    }, DELETE_DELAY_MS);
    deleteTimers.current.set(goalId, timer);
  }, [allGoals, invalidateGoals]);

  const undoDelete = useCallback((goalId: string) => {
    const timer = deleteTimers.current.get(goalId);
    if (timer) clearTimeout(timer);
    deleteTimers.current.delete(goalId);
    setPendingDeletes((prev) => prev.filter((p) => p.id !== goalId));
  }, []);

  return {
    loading, goals, accounts, stats,
    pinWarning,
    editingGoal,
    selectedGoal,
    openGoalModal, closeGoalModal, closeAssignModal,
    handleCreateGoal, handleEditGoal,
    handleAssignFunds, handleSubmitFunds,
    handleToggleComplete, handleTogglePin, handleDelete,
    pendingDeletes, undoDelete,
  };
}
