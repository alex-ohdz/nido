'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';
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

function reducer(state: DistribuidorState, action: DistribuidorAction): DistribuidorState {
  switch (action.type) {
    case 'LOAD':
      return action.payload;

    case 'SET_MONTO_TOTAL': {
      const partidas = state.partidas.map(p => recalcMonto(p, action.monto));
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
      const familiares = state.familiares.map(f => {
        const partida = state.partidas.find(p => p.familiarId === f.id);
        return partida ? { ...f, saldoAcumulado: f.saldoAcumulado + partida.monto } : f;
      });
      // Reset amounts so the same distribution can't be accidentally saved twice
      const partidas = state.partidas.map(p => ({ ...p, monto: 0, porcentaje: 0 }));
      return { ...state, familiares, partidas };
    }

    default:
      return state;
  }
}

export function useDistribuidor() {
  const [state, dispatch] = useReducer(reducer, DEFAULT_STATE);
  // Skip the save effect on the very first render to avoid overwriting persisted
  // data with DEFAULT_STATE before the load effect has a chance to restore it.
  const isInitialRender = useRef(true);

  useEffect(() => {
    const saved = loadState();
    if (saved) dispatch({ type: 'LOAD', payload: saved });
  }, []);

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }
    saveState(state);
  }, [state]);

  const sinAsignar = state.montoTotal - state.partidas.reduce((s, p) => s + p.monto, 0);

  const guardar = useCallback(() => {
    dispatch({ type: 'GUARDAR' });
  }, []);

  return { state, dispatch, sinAsignar, guardar };
}
