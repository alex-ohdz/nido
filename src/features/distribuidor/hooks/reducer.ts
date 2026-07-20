import { toPartidaId } from '../types';
import type { DistribuidorAction, DistribuidorState, PartidaCategoria, PartidaFamiliar } from '../types';

export const INIT_STATE: DistribuidorState = {
  montoTotal: 0,
  modoInput: 'monto',
  partidasCategoria: [],
  partidasFamiliar: [],
  partidasAhorro: [],
};

function recalc<T extends { monto: number; porcentaje: number }>(
  p: T,
  modoInput: 'porcentaje' | 'monto',
  montoTotal: number,
): T {
  return modoInput === 'monto'
    ? { ...p, porcentaje: montoTotal > 0 ? (p.monto / montoTotal) * 100 : 0 }
    : { ...p, monto: (p.porcentaje / 100) * montoTotal };
}

export function reducer(state: DistribuidorState, action: DistribuidorAction): DistribuidorState {
  switch (action.type) {
    case 'SET_MONTO_TOTAL':
      return {
        ...state,
        montoTotal: action.monto,
        partidasCategoria: state.partidasCategoria.map(p => recalc(p, state.modoInput, action.monto)),
        partidasFamiliar: state.partidasFamiliar.map(p => recalc(p, state.modoInput, action.monto)),
        partidasAhorro: state.partidasAhorro.map(p => recalc(p, state.modoInput, action.monto)),
      };

    case 'SET_MODO':
      return { ...state, modoInput: action.modo };

    case 'ADD_PARTIDA_CATEGORIA':
      return {
        ...state,
        partidasCategoria: [
          ...state.partidasCategoria,
          { id: toPartidaId(crypto.randomUUID()), tipo: 'categoria', categoryId: '', monto: 0, porcentaje: 0 },
        ],
      };

    case 'REMOVE_PARTIDA_CATEGORIA':
      return { ...state, partidasCategoria: state.partidasCategoria.filter(p => p.id !== action.id) };

    case 'SET_PARTIDA_CATEGORIA':
      return {
        ...state,
        partidasCategoria: state.partidasCategoria.map(p =>
          p.id === action.id ? { ...p, categoryId: action.categoryId } : p
        ),
      };

    case 'ADD_PARTIDA_AHORRO':
      return {
        ...state,
        partidasAhorro: [
          ...state.partidasAhorro,
          { id: toPartidaId(crypto.randomUUID()), tipo: 'familiar', goalId: '', monto: 0, porcentaje: 0 },
        ],
      };

    case 'REMOVE_PARTIDA_AHORRO':
      return { ...state, partidasAhorro: state.partidasAhorro.filter(p => p.id !== action.id) };

    case 'SET_PARTIDA_AHORRO':
      return {
        ...state,
        partidasAhorro: state.partidasAhorro.map(p =>
          p.id === action.id ? { ...p, goalId: action.goalId } : p
        ),
      };

    case 'UPDATE_PARTIDA_VALOR': {
      const apply = <T extends { id: PartidaCategoria['id'] | PartidaFamiliar['id']; monto: number; porcentaje: number }>(p: T): T => {
        if (p.id !== action.id) return p;
        if (state.modoInput === 'monto') {
          const porcentaje = state.montoTotal > 0 ? (action.valor / state.montoTotal) * 100 : 0;
          return { ...p, monto: action.valor, porcentaje };
        }
        const monto = (action.valor / 100) * state.montoTotal;
        return { ...p, porcentaje: action.valor, monto };
      };
      return {
        ...state,
        partidasCategoria: state.partidasCategoria.map(apply),
        partidasFamiliar: state.partidasFamiliar.map(apply),
        partidasAhorro: state.partidasAhorro.map(apply),
      };
    }

    case 'SYNC_FAMILIARES': {
      const existing = new Map(state.partidasFamiliar.map(p => [p.goalId, p]));
      const idsSet = new Set(action.goalIds);
      const partidasFamiliar: PartidaFamiliar[] = action.goalIds.map(goalId =>
        existing.get(goalId) ?? {
          id: toPartidaId(crypto.randomUUID()),
          tipo: 'familiar',
          goalId,
          monto: 0,
          porcentaje: 0,
        }
      );
      if (
        partidasFamiliar.length === state.partidasFamiliar.length &&
        state.partidasFamiliar.every(p => idsSet.has(p.goalId))
      ) {
        return state;
      }
      return { ...state, partidasFamiliar };
    }

    case 'APPLY_REPARTO': {
      const existing = new Map(state.partidasAhorro.map(p => [p.goalId, p]));
      for (const entry of action.entries) {
        const porcentaje = state.montoTotal > 0 ? (entry.monto / state.montoTotal) * 100 : 0;
        const current = existing.get(entry.goalId);
        existing.set(entry.goalId, current
          ? { ...current, monto: entry.monto, porcentaje }
          : { id: toPartidaId(crypto.randomUUID()), tipo: 'familiar', goalId: entry.goalId, monto: entry.monto, porcentaje }
        );
      }
      return { ...state, partidasAhorro: Array.from(existing.values()) };
    }

    case 'PREFILL': {
      const isUntouched =
        state.montoTotal === 0 &&
        state.partidasCategoria.length === 0 &&
        state.partidasAhorro.length === 0;
      if (!isUntouched) return state;

      const partidasCategoria: PartidaCategoria[] = action.categoria.map(c => ({
        id: toPartidaId(crypto.randomUUID()),
        tipo: 'categoria',
        categoryId: c.categoryId,
        monto: c.monto,
        porcentaje: c.porcentaje,
      }));

      const partidasAhorro: PartidaFamiliar[] = action.ahorro.map(a => ({
        id: toPartidaId(crypto.randomUUID()),
        tipo: 'familiar',
        goalId: a.goalId,
        monto: a.monto,
        porcentaje: a.porcentaje,
      }));

      const familiarByGoalId = new Map(action.familiar.map(f => [f.goalId, f]));
      const partidasFamiliar = state.partidasFamiliar.map(p => {
        const match = familiarByGoalId.get(p.goalId);
        return match ? { ...p, monto: match.monto, porcentaje: match.porcentaje } : p;
      });

      return { ...state, montoTotal: action.montoTotal, partidasCategoria, partidasFamiliar, partidasAhorro };
    }

    case 'RESET':
      return {
        ...state,
        montoTotal: 0,
        partidasCategoria: state.partidasCategoria.map(p => ({ ...p, monto: 0, porcentaje: 0 })),
        partidasFamiliar: state.partidasFamiliar.map(p => ({ ...p, monto: 0, porcentaje: 0 })),
        partidasAhorro: state.partidasAhorro.map(p => ({ ...p, monto: 0, porcentaje: 0 })),
      };

    default:
      return state;
  }
}
