export type PartidaId = string & { readonly __brand: 'PartidaId' };

export const EPSILON_ASIGNACION = 0.01;

interface PartidaBase {
  id: PartidaId;
  monto: number;
  porcentaje: number;
}

export interface PartidaCategoria extends PartidaBase {
  tipo: 'categoria';
  categoryId: string;
}

export interface PartidaFamiliar extends PartidaBase {
  tipo: 'familiar';
  goalId: string;
}

export type Partida = PartidaCategoria | PartidaFamiliar;

export interface DistribuidorState {
  montoTotal: number;
  modoInput: 'porcentaje' | 'monto';
  partidasCategoria: PartidaCategoria[];
  partidasFamiliar: PartidaFamiliar[];
  partidasAhorro: PartidaFamiliar[];
}

export type DistribuidorAction =
  | { type: 'SET_MONTO_TOTAL'; monto: number }
  | { type: 'SET_MODO'; modo: 'porcentaje' | 'monto' }
  | { type: 'ADD_PARTIDA_CATEGORIA' }
  | { type: 'REMOVE_PARTIDA_CATEGORIA'; id: PartidaId }
  | { type: 'SET_PARTIDA_CATEGORIA'; id: PartidaId; categoryId: string }
  | { type: 'ADD_PARTIDA_AHORRO' }
  | { type: 'REMOVE_PARTIDA_AHORRO'; id: PartidaId }
  | { type: 'SET_PARTIDA_AHORRO'; id: PartidaId; goalId: string }
  | { type: 'UPDATE_PARTIDA_VALOR'; id: PartidaId; valor: number }
  | { type: 'SYNC_FAMILIARES'; goalIds: string[] }
  | { type: 'APPLY_REPARTO'; entries: { goalId: string; monto: number }[] }
  | {
      type: 'PREFILL';
      montoTotal: number;
      categoria: { categoryId: string; monto: number; porcentaje: number }[];
      familiar: { goalId: string; monto: number; porcentaje: number }[];
      ahorro: { goalId: string; monto: number; porcentaje: number }[];
    }
  | { type: 'RESET' };

export const toPartidaId = (s: string): PartidaId => s as PartidaId;
