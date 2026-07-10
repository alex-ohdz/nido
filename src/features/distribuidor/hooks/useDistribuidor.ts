'use client';

import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import type { DistribuidorAction, DistribuidorState, Familiar, Partida } from '../types';
import { loadState, saveState } from '../lib/storage';

const DEFAULT_STATE: DistribuidorState = {
  montoTotal: 0,
  modoInput: 'monto',
  partidas: [
    { id: '1', nombre: 'Ahorro', monto: 0, porcentaje: 0, tipo: 'categoria' },
    { id: '2', nombre: 'Gastos fijos', monto: 0, porcentaje: 0, tipo: 'categoria' },
  ],
  familiares: [],
};

function recalcMonto(p: Partida, montoTotal: number): Partida {
  return { ...p, monto: (p.porcentaje / 100) * montoTotal };
}

export function reducer(state: DistribuidorState, action: DistribuidorAction): DistribuidorState {
  switch (action.type) {
    case 'SET_MONTO_TOTAL': {
      const partidas = state.modoInput === 'monto'
        ? state.partidas.map(p => ({
            ...p,
            porcentaje: action.monto > 0 ? (p.monto / action.monto) * 100 : 0,
          }))
        : state.partidas.map(p => recalcMonto(p, action.monto));
      return { ...state, montoTotal: action.monto, partidas };
    }

    case 'SET_MODO':
      return { ...state, modoInput: action.modo };

    case 'ADD_PARTIDA':
      return {
        ...state,
        partidas: [
          ...state.partidas,
          { id: crypto.randomUUID(), nombre: 'Nueva categoría', monto: 0, porcentaje: 0, tipo: 'categoria' },
        ],
      };

    case 'REMOVE_PARTIDA':
      return { ...state, partidas: state.partidas.filter(p => p.id !== action.id) };

    case 'UPDATE_PARTIDA_NOMBRE':
      return {
        ...state,
        partidas: state.partidas.map(p =>
          p.id === action.id ? { ...p, nombre: action.nombre } : p
        ),
      };

    case 'UPDATE_PARTIDA_VALOR': {
      const partidas = state.partidas.map(p => {
        if (p.id !== action.id) return p;
        if (state.modoInput === 'monto') {
          const porcentaje = state.montoTotal > 0 ? (action.valor / state.montoTotal) * 100 : 0;
          return { ...p, monto: action.valor, porcentaje };
        } else {
          const monto = (action.valor / 100) * state.montoTotal;
          return { ...p, porcentaje: action.valor, monto };
        }
      });
      return { ...state, partidas };
    }

    case 'ADD_FAMILIAR': {
      const familiar: Familiar = {
        id: crypto.randomUUID(),
        nombre: action.nombre,
        saldoAcumulado: 0,
      };
      const partida: Partida = {
        id: crypto.randomUUID(),
        nombre: action.nombre,
        monto: 0,
        porcentaje: 0,
        tipo: 'familiar',
        familiarId: familiar.id,
      };
      return {
        ...state,
        familiares: [...state.familiares, familiar],
        partidas: [...state.partidas, partida],
      };
    }

    case 'REMOVE_FAMILIAR':
      return {
        ...state,
        familiares: state.familiares.filter(f => f.id !== action.id),
        partidas: state.partidas.filter(p => p.familiarId !== action.id),
      };

    case 'GUARDAR': {
      const montoByFamiliarId = new Map<string, number>();
      for (const p of state.partidas) {
        if (p.familiarId) montoByFamiliarId.set(p.familiarId, p.monto);
      }
      const familiares = state.familiares.map(f => {
        const monto = montoByFamiliarId.get(f.id);
        return monto !== undefined ? { ...f, saldoAcumulado: f.saldoAcumulado + monto } : f;
      });
      const partidas = state.partidas.map(p => ({ ...p, monto: 0, porcentaje: 0 }));
      return { ...state, montoTotal: 0, familiares, partidas };
    }

    default:
      return state;
  }
}

export function useDistribuidor() {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadState() ?? DEFAULT_STATE);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => saveState(state), 500);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [state]);

  const sinAsignar = useMemo(
    () => state.montoTotal - state.partidas.reduce((s, p) => s + p.monto, 0),
    [state.montoTotal, state.partidas]
  );

  const guardar = useCallback(() => {
    dispatch({ type: 'GUARDAR' });
  }, []);

  return { state, dispatch, sinAsignar, guardar };
}
