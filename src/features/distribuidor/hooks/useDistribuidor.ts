'use client';

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useHousehold } from '@/contexts';
import { getCategories } from '@/features/finanzas/api/categories';
import { getSavingsGoals, createSavingsGoal, getOrCreatePersonLibreGoal } from '@/features/finanzas/api/goals';
import { getPersons } from '@/features/finanzas/api/persons';
import { getRepartoRatios, saveRepartoRatio } from '@/features/finanzas/api/reparto';
import { guardarDistribucion, getUltimaDistribucion } from '../api/distribuciones';
import { qk } from '@/lib/queryKeys';
import { INIT_STATE, reducer } from './reducer';

export function useDistribuidor() {
  const { householdId } = useHousehold();
  const queryClient = useQueryClient();
  const [state, dispatch] = useReducer(reducer, INIT_STATE);
  const [saving, setSaving] = useState(false);
  const [repartiendo, setRepartiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasPrefilledRef = useRef(false);
  const clearError = useCallback(() => setError(null), []);

  const { data: categories = [], isPending: loadingCategories } = useQuery({
    queryKey: qk.categories(householdId),
    queryFn: () => getCategories().then(d => d ?? []),
    enabled: !!householdId,
  });

  const { data: goals = [], isPending: loadingGoals } = useQuery({
    queryKey: qk.goals(householdId),
    queryFn: () => getSavingsGoals().then(d => d ?? []),
    enabled: !!householdId,
  });

  const { data: persons = [], isPending: loadingPersons } = useQuery({
    queryKey: qk.persons(householdId),
    queryFn: () => getPersons().then(d => d ?? []),
    enabled: !!householdId,
  });

  const { data: repartoRatios = [] } = useQuery({
    queryKey: qk.repartoRatios(householdId),
    queryFn: () => getRepartoRatios().then(d => d ?? []),
    enabled: !!householdId,
  });

  const { data: ultimaDistribucion, isPending: loadingUltima } = useQuery({
    queryKey: qk.ultimaDistribucion(householdId),
    queryFn: () => getUltimaDistribucion(householdId),
    enabled: !!householdId,
  });

  const familiarGoals = useMemo(() => goals.filter(g => g.es_familiar), [goals]);
  const otherGoals = useMemo(() => goals.filter(g => !g.es_familiar), [goals]);

  useEffect(() => {
    if (loadingGoals) return;
    dispatch({ type: 'SYNC_FAMILIARES', goalIds: familiarGoals.map(g => g.id) });
  }, [familiarGoals, loadingGoals]);

  useEffect(() => {
    // hasPrefilledRef guards against categories/goals refetch churn re-firing this after the first run.
    if (hasPrefilledRef.current) return;
    if (loadingCategories || loadingGoals || loadingUltima) return;
    if (!ultimaDistribucion) return;
    hasPrefilledRef.current = true;

    const categoryIds = new Set(categories.map(c => c.id));
    const goalIds = new Set(goals.map(g => g.id));

    const categoria = ultimaDistribucion.partidas
      .filter(p => p.tipo === 'categoria' && p.category_id && categoryIds.has(p.category_id))
      .map(p => ({ categoryId: p.category_id as string, monto: p.monto, porcentaje: p.porcentaje }));

    const familiarEntries = ultimaDistribucion.partidas
      .filter(p => p.tipo === 'familiar' && p.goal_id && goalIds.has(p.goal_id))
      .map(p => ({ goalId: p.goal_id as string, monto: p.monto, porcentaje: p.porcentaje }));

    const familiarGoalIds = new Set(familiarGoals.map(g => g.id));
    const familiar = familiarEntries.filter(f => familiarGoalIds.has(f.goalId));
    const ahorro = familiarEntries.filter(f => !familiarGoalIds.has(f.goalId));

    dispatch({ type: 'PREFILL', montoTotal: ultimaDistribucion.montoTotal, categoria, familiar, ahorro });
  }, [ultimaDistribucion, categories, goals, familiarGoals, loadingCategories, loadingGoals, loadingUltima]);

  const sinAsignar = useMemo(() => {
    const asignado =
      state.partidasCategoria.reduce((s, p) => s + p.monto, 0) +
      state.partidasFamiliar.reduce((s, p) => s + p.monto, 0) +
      state.partidasAhorro.reduce((s, p) => s + p.monto, 0);
    return state.montoTotal - asignado;
  }, [state]);

  const invalidateGoals = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: qk.goals(householdId) });
  }, [queryClient, householdId]);

  const agregarFamiliar = useCallback(async (nombre: string) => {
    if (!householdId) return false;
    setError(null);
    try {
      await createSavingsGoal(householdId, {
        name: nombre,
        description: null,
        target: null,
        due_date: null,
        priority: 'medium',
        es_familiar: true,
        person_id: null,
      });
      invalidateGoals();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al añadir familiar');
      return false;
    }
  }, [householdId, invalidateGoals]);

  const repartirLibre = useCallback(async (selections: { personId: string; ratio: number }[]) => {
    if (!householdId || repartiendo) return false;
    setRepartiendo(true);
    setError(null);
    try {
      const activas = selections.filter(s => s.ratio > 0);
      const entries = await Promise.all(activas.map(async (s) => {
        const person = persons.find(p => p.id === s.personId);
        if (!person) throw new Error('Persona no encontrada');
        const goal = await getOrCreatePersonLibreGoal(householdId, s.personId, person.name);
        const monto = Math.round(sinAsignar * (s.ratio / 100) * 100) / 100;
        return { goalId: goal.id, monto };
      }));

      dispatch({ type: 'APPLY_REPARTO', entries });

      await Promise.all(activas.map(s => saveRepartoRatio(householdId, s.personId, s.ratio)));

      invalidateGoals();
      void queryClient.invalidateQueries({ queryKey: qk.repartoRatios(householdId) });
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al repartir el importe sin asignar');
      return false;
    } finally {
      setRepartiendo(false);
    }
  }, [householdId, repartiendo, persons, sinAsignar, invalidateGoals, queryClient]);

  const guardar = useCallback(async () => {
    if (!householdId || saving) return false;
    setSaving(true);
    setError(null);
    try {
      const partidas = [
        ...state.partidasCategoria
          .filter(p => p.categoryId)
          .map(p => ({
            tipo: 'categoria' as const,
            category_id: p.categoryId,
            goal_id: null,
            nombre: categories.find(c => c.id === p.categoryId)?.name ?? '',
            monto: p.monto,
            porcentaje: p.porcentaje,
          })),
        ...state.partidasFamiliar.map(p => ({
          tipo: 'familiar' as const,
          category_id: null,
          goal_id: p.goalId,
          nombre: goals.find(g => g.id === p.goalId)?.name ?? '',
          monto: p.monto,
          porcentaje: p.porcentaje,
        })),
        ...state.partidasAhorro
          .filter(p => p.goalId)
          .map(p => ({
            tipo: 'familiar' as const,
            category_id: null,
            goal_id: p.goalId,
            nombre: goals.find(g => g.id === p.goalId)?.name ?? '',
            monto: p.monto,
            porcentaje: p.porcentaje,
          })),
      ];

      await guardarDistribucion(householdId, state.montoTotal, partidas);

      dispatch({ type: 'RESET' });
      invalidateGoals();
      void queryClient.invalidateQueries({ queryKey: qk.ultimaDistribucion(householdId) });
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar la distribución');
      return false;
    } finally {
      setSaving(false);
    }
  }, [householdId, saving, state, categories, goals, invalidateGoals, queryClient]);

  return {
    state,
    dispatch,
    sinAsignar,
    guardar,
    saving,
    error,
    clearError,
    categories,
    goals,
    familiarGoals,
    otherGoals,
    persons,
    repartoRatios,
    repartirLibre,
    repartiendo,
    agregarFamiliar,
    loading: !householdId || loadingCategories || loadingGoals || loadingPersons,
  };
}
