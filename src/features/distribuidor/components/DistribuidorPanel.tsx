'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon, UndoToastStack } from '@/components/ui';
import { iconsMap } from '@/lib';
import { useDistribuidor } from '../hooks/useDistribuidor';
import { useNumberInput } from '../hooks/useNumberInput';
import { PartidaRow } from './PartidaRow';
import { FamiliarRow } from './FamiliarRow';
import { AhorroRow } from './AhorroRow';
import { DistribucionChart } from './DistribucionChart';
import { RepartirLibrePanel } from './RepartirLibrePanel';
import { EPSILON_ASIGNACION, toPartidaId } from '../types';
import type { PartidaId } from '../types';

const DELETE_DELAY_MS = 5000;

interface PendingDelete {
  id: PartidaId;
  tipo: 'categoria' | 'ahorro';
  label: string;
}

export const DistribuidorPanel = memo(function DistribuidorPanel() {
  const {
    state, dispatch, sinAsignar, guardar, saving, error, clearError,
    categories, goals, otherGoals, agregarFamiliar, loading,
    persons, repartoRatios, repartirLibre, repartiendo,
  } = useDistribuidor();
  const [nuevoFamiliar, setNuevoFamiliar] = useState('');
  const [addingFamiliar, setAddingFamiliar] = useState(false);
  const [guardadoOk, setGuardadoOk] = useState(false);
  const [recentAmounts, setRecentAmounts] = useState<number[]>([]);
  const [pendingDeletes, setPendingDeletes] = useState<PendingDelete[]>([]);
  const [highlightedId, setHighlightedId] = useState<PartidaId | null>(null);
  const deleteTimers = useRef(new Map<PartidaId, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    if (!highlightedId) return;
    const timer = setTimeout(() => setHighlightedId(null), 2500);
    return () => clearTimeout(timer);
  }, [highlightedId]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(clearError, 6000);
    return () => clearTimeout(timer);
  }, [error, clearError]);

  useEffect(() => {
    const timers = deleteTimers.current;
    return () => { timers.forEach(t => clearTimeout(t)); };
  }, []);

  const registerAmount = useCallback((valor: number) => {
    if (!Number.isFinite(valor) || valor <= 0) return;
    setRecentAmounts(prev => [valor, ...prev.filter(v => v !== valor)].slice(0, 3));
  }, []);

  const requestDelete = useCallback((id: PartidaId, tipo: PendingDelete['tipo'], label: string) => {
    setPendingDeletes(prev => [...prev, { id, tipo, label }]);
    const timer = setTimeout(() => {
      dispatch({
        type: tipo === 'categoria' ? 'REMOVE_PARTIDA_CATEGORIA' : 'REMOVE_PARTIDA_AHORRO',
        id,
      });
      deleteTimers.current.delete(id);
      setPendingDeletes(prev => prev.filter(p => p.id !== id));
    }, DELETE_DELAY_MS);
    deleteTimers.current.set(id, timer);
  }, [dispatch]);

  const undoDelete = useCallback((id: PartidaId) => {
    const timer = deleteTimers.current.get(id);
    if (timer) clearTimeout(timer);
    deleteTimers.current.delete(id);
    setPendingDeletes(prev => prev.filter(p => p.id !== id));
  }, []);

  const pendingIds = useMemo(() => new Set(pendingDeletes.map(p => p.id)), [pendingDeletes]);
  const {
    displayValue: montoDisplay,
    onChange: onMontoChange,
    handleFocus: onMontoFocus,
    handleBlur: onMontoBlur,
  } = useNumberInput(state.montoTotal, v => dispatch({ type: 'SET_MONTO_TOTAL', monto: v }));

  const usedCategoryIds = useMemo(
    () => new Set(state.partidasCategoria.map(p => p.categoryId).filter(Boolean)),
    [state.partidasCategoria]
  );

  const goalById = useMemo(() => new Map(goals.map(g => [g.id, g])), [goals]);

  const usedGoalIds = useMemo(
    () => new Set(state.partidasAhorro.map(p => p.goalId).filter(Boolean)),
    [state.partidasAhorro]
  );

  const totalAsignado = state.montoTotal - sinAsignar;

  const sinAsignarColor =
    sinAsignar < -EPSILON_ASIGNACION ? 'text-red-400' :
    Math.abs(sinAsignar) < EPSILON_ASIGNACION ? 'text-lime-400' :
    'text-amber-400';

  async function handleGuardar() {
    const ok = await guardar();
    if (!ok) return;
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2000);
  }

  async function handleAddFamiliar() {
    const nombre = nuevoFamiliar.trim();
    if (!nombre || addingFamiliar) return;
    setAddingFamiliar(true);
    try {
      const ok = await agregarFamiliar(nombre);
      if (ok) setNuevoFamiliar('');
    } finally {
      setAddingFamiliar(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-zinc-800/60 bg-zinc-900 h-14 animate-pulse" />
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3 space-y-6">
            <div className="rounded-xl border border-zinc-800/60 bg-zinc-900 h-40 animate-pulse" />
            <div className="rounded-xl border border-zinc-800/60 bg-zinc-900 h-40 animate-pulse" />
          </div>
          <div className="lg:col-span-2 rounded-xl border border-zinc-800/60 bg-zinc-900 h-72 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Resumen compacto: monto total (editable) / asignado / sin asignar / modo de entrada */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-zinc-800/60 bg-zinc-900 px-5 py-3">
        <div className="flex items-center gap-2">
          <label htmlFor="monto-total" className="text-xs text-zinc-500 whitespace-nowrap">Monto total</label>
          <div className="relative">
            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-zinc-600 text-sm font-mono">€</span>
            <input
              id="monto-total"
              type="number"
              min="0"
              step="0.01"
              value={montoDisplay}
              onFocus={onMontoFocus}
              onChange={onMontoChange}
              onBlur={onMontoBlur}
              placeholder="0.00"
              className="w-24 bg-transparent pl-4 text-sm font-semibold font-mono tabular-nums text-zinc-100 border-b border-transparent focus:outline-none focus:border-lime-400 placeholder:text-zinc-700"
            />
          </div>
        </div>

        <div className="h-4 w-px bg-zinc-800" />

        <div className="flex items-center gap-1.5 text-sm">
          <span className="text-zinc-500">Asignado</span>
          <span className="font-semibold font-mono tabular-nums text-zinc-200">€ {totalAsignado.toFixed(2)}</span>
        </div>

        <div className="h-4 w-px bg-zinc-800" />

        <div className="flex items-center gap-1.5 text-sm">
          <span className="text-zinc-500">Sin asignar</span>
          <span className={`font-semibold font-mono tabular-nums ${sinAsignarColor}`}>€ {sinAsignar.toFixed(2)}</span>
        </div>

        <div className="ml-auto flex rounded-lg border border-zinc-700 overflow-hidden text-xs">
          <button
            onClick={() => dispatch({ type: 'SET_MODO', modo: 'monto' })}
            className={`px-3 py-1.5 flex items-center gap-1.5 transition-colors ${
              state.modoInput === 'monto'
                ? 'bg-zinc-100 text-zinc-950 font-semibold'
                : 'text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            <Icon name={iconsMap.income} size={13} />
            Monto
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_MODO', modo: 'porcentaje' })}
            className={`px-3 py-1.5 flex items-center gap-1.5 transition-colors border-l border-zinc-700 ${
              state.modoInput === 'porcentaje'
                ? 'bg-zinc-100 text-zinc-950 font-semibold'
                : 'text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            <Icon name={iconsMap.percent} size={13} />
            Porcentaje
          </button>
        </div>
      </div>

      {/* Main content: rows + chart */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Left: categories + familiares */}
        <div className="lg:col-span-3 space-y-6">
          {/* Categorías */}
          <div className="rounded-xl border border-zinc-800/60 bg-zinc-900 p-5 space-y-1">
            <h2 className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-3">Categorías</h2>
            {state.partidasCategoria.length === 0 && (
              <p className="text-sm text-zinc-600 text-center py-2">Sin categorías</p>
            )}
            {state.partidasCategoria.filter(p => !pendingIds.has(p.id)).map(partida => (
              <PartidaRow
                key={partida.id}
                partida={partida}
                categories={categories}
                usedCategoryIds={usedCategoryIds}
                modoInput={state.modoInput}
                dispatch={dispatch}
                recentAmounts={recentAmounts}
                onAmountCommit={registerAmount}
                highlighted={partida.id === highlightedId}
                onDelete={() => requestDelete(
                  partida.id,
                  'categoria',
                  categories.find(c => c.id === partida.categoryId)?.name ?? 'esta categoría'
                )}
              />
            ))}
            <button
              onClick={() => dispatch({ type: 'ADD_PARTIDA_CATEGORIA' })}
              disabled={usedCategoryIds.size >= categories.length}
              className="flex items-center gap-1.5 mt-2 px-3 py-1.5 text-sm text-zinc-300 bg-zinc-800 border border-zinc-700 rounded-lg hover:bg-zinc-700 hover:border-zinc-600 disabled:opacity-40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40"
            >
              <Icon name={iconsMap.add} size={14} />
              Añadir categoría
            </button>
          </div>

          {/* Ahorros */}
          <div className="rounded-xl border border-zinc-800/60 bg-zinc-900 p-5 space-y-1">
            <h2 className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-3 flex items-center gap-1.5">
              <Icon name={iconsMap.savings} size={12} className="text-zinc-600" />
              Ahorros
            </h2>
            {state.partidasAhorro.length === 0 && (
              <p className="text-sm text-zinc-600 text-center py-2">Sin metas de ahorro añadidas</p>
            )}
            {state.partidasAhorro.filter(p => !pendingIds.has(p.id)).map(partida => (
              <AhorroRow
                key={partida.id}
                partida={partida}
                goals={otherGoals}
                usedGoalIds={usedGoalIds}
                modoInput={state.modoInput}
                dispatch={dispatch}
                recentAmounts={recentAmounts}
                onAmountCommit={registerAmount}
                highlighted={partida.id === highlightedId}
                onDelete={() => requestDelete(
                  partida.id,
                  'ahorro',
                  otherGoals.find(g => g.id === partida.goalId)?.name ?? 'esta meta'
                )}
              />
            ))}
            <button
              onClick={() => dispatch({ type: 'ADD_PARTIDA_AHORRO' })}
              disabled={usedGoalIds.size >= otherGoals.length}
              className="flex items-center gap-1.5 mt-2 px-3 py-1.5 text-sm text-zinc-300 bg-zinc-800 border border-zinc-700 rounded-lg hover:bg-zinc-700 hover:border-zinc-600 disabled:opacity-40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40"
            >
              <Icon name={iconsMap.add} size={14} />
              Añadir ahorro
            </button>
          </div>

          {/* Familiares */}
          <div className="rounded-xl border border-zinc-800/60 bg-zinc-900 p-5 space-y-1">
            <h2 className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-3 flex items-center gap-1.5">
              <Icon name={iconsMap.family} size={12} className="text-zinc-600" />
              Familiares
            </h2>
            {state.partidasFamiliar.length === 0 && (
              <p className="text-sm text-zinc-600 text-center py-2">Sin familiares añadidos</p>
            )}
            {state.partidasFamiliar.map(partida => {
              const goal = goalById.get(partida.goalId);
              if (!goal) return null;
              return (
                <FamiliarRow
                  key={partida.id}
                  goal={goal}
                  partida={partida}
                  modoInput={state.modoInput}
                  dispatch={dispatch}
                  recentAmounts={recentAmounts}
                  onAmountCommit={registerAmount}
                  highlighted={partida.id === highlightedId}
                />
              );
            })}
            {/* Add familiar input */}
            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={nuevoFamiliar}
                onChange={e => setNuevoFamiliar(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddFamiliar()}
                placeholder="Nombre del familiar"
                maxLength={50}
                disabled={addingFamiliar}
                className="flex-1 min-w-0 rounded-lg border border-zinc-700 bg-zinc-950 text-zinc-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-lime-400 disabled:opacity-40"
              />
              <button
                onClick={handleAddFamiliar}
                disabled={!nuevoFamiliar.trim() || addingFamiliar}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-zinc-300 bg-zinc-800 border border-zinc-700 rounded-lg hover:bg-zinc-700 hover:border-zinc-600 disabled:opacity-40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40"
              >
                <Icon name={iconsMap.add} size={14} />
                Añadir
              </button>
            </div>
          </div>

          {/* Repartir sin asignar */}
          <RepartirLibrePanel
            persons={persons}
            repartoRatios={repartoRatios}
            sinAsignar={sinAsignar}
            repartiendo={repartiendo}
            onRepartir={repartirLibre}
          />
        </div>

        {/* Right: chart */}
        <div className="lg:col-span-2">
          <DistribucionChart
            state={state}
            sinAsignar={sinAsignar}
            categories={categories}
            goals={goals}
            onSliceClick={setHighlightedId}
          />
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          onClick={handleGuardar}
          disabled={saving}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-60 ${
            guardadoOk
              ? 'bg-emerald-400 text-zinc-950'
              : 'bg-lime-400 hover:bg-lime-300 text-zinc-950'
          }`}
        >
          <Icon name={guardadoOk ? iconsMap.success : iconsMap.savings} size={16} />
          {saving ? 'Guardando…' : guardadoOk ? 'Guardado' : 'Guardar distribución'}
        </button>
      </div>

      <UndoToastStack items={pendingDeletes} onUndo={id => undoDelete(toPartidaId(id))} />

      {error && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 bg-zinc-800 border border-red-500/40 rounded-xl shadow-2xl">
          <Icon name={iconsMap.error} size={16} className="text-red-400 shrink-0" />
          <span className="text-sm text-zinc-200">{error}</span>
          <button
            type="button"
            onClick={clearError}
            className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40 rounded"
            aria-label="Cerrar"
          >
            <Icon name={iconsMap.close} size={14} />
          </button>
        </div>
      )}
    </div>
  );
});
