'use client';

import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import type {
  DistribuidorAction,
  DistribuidorState,
  Familiar,
  FamiliarId,
  PartidaCategoria,
  PartidaFamiliar,
  PartidaId,
} from '../types';
import { loadState, saveState } from '../lib/storage';

const DEFAULT_STATE: DistribuidorState = {
  montoTotal: 0,
  modoInput: 'monto',
  partidas: [
    { id: '1' as PartidaId, nombre: 'Ahorro', monto: 0, porcentaje: 0, tipo: 'categoria' },
    { id: '2' as PartidaId, nombre: 'Gastos fijos', monto: 0, porcentaje: 0, tipo: 'categoria' },
  ],
  familiares: [],
};

export function reducer(state: DistribuidorState, action: DistribuidorAction): DistribuidorState {
  switch (action.type) {
    case 'SET_MONTO_TOTAL': {
      const partidas = state.modoInput === 'monto'
        ? state.partidas.map(p => ({
            ...p,
            porcentaje: action.monto > 0 ? (p.monto / action.monto) * 100 : 0,
          }))
        : state.partidas.map(p => ({ ...p, monto: (p.porcentaje / 100) * action.monto }));
      return { ...state, montoTotal: action.monto, partidas };
    }

    case 'SET_MODO':
      return { ...state, modoInput: action.modo };

    case 'ADD_PARTIDA': {
      const partida: PartidaCategoria = {
        id: crypto.randomUUID() as PartidaId,
        nombre: 'Nueva categoría',
        monto: 0,
        porcentaje: 0,
        tipo: 'categoria',
      };
      return { ...state, partidas: [...state.partidas, partida] };
    }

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
      const familiarId = crypto.randomUUID() as FamiliarId;
      const familiar: Familiar = { id: familiarId, nombre: action.nombre, saldoAcumulado: 0 };
      const partida: PartidaFamiliar = {
        id: crypto.randomUUID() as PartidaId,
        nombre: action.nombre,
        monto: 0,
        porcentaje: 0,
        tipo: 'familiar',
        familiarId,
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
        partidas: state.partidas.filter(
          p => p.tipo !== 'familiar' || p.familiarId !== action.id
        ),
      };

    case 'GUARDAR': {
      const montoByFamiliarId = new Map<FamiliarId, number>();
      for (const p of state.partidas) {
        if (p.tipo === 'familiar') montoByFamiliarId.set(p.familiarId, p.monto);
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
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });

  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      const result = saveState(state);
      if (!result.ok) console.warn('[distribuidor] saveState failed:', result.error);
    }, 500);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [state]);

  // Flush any pending save so in-flight changes are not lost on unmount.
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveState(stateRef.current);
    };
  }, []);

  const sinAsignar = useMemo(
    () => state.montoTotal - state.partidas.reduce((s, p) => s + p.monto, 0),
    [state.montoTotal, state.partidas]
  );

  const guardar = useCallback(() => dispatch({ type: 'GUARDAR' }), []);

  return { state, dispatch, sinAsignar, guardar };
}
