export type FamiliarId = string & { readonly __brand: 'FamiliarId' };
export type PartidaId  = string & { readonly __brand: 'PartidaId' };

export interface Familiar {
  id: FamiliarId;
  nombre: string;
  saldoAcumulado: number;
}

interface PartidaBase {
  id: PartidaId;
  nombre: string;
  monto: number;
  porcentaje: number;
}

export interface PartidaCategoria extends PartidaBase {
  tipo: 'categoria';
}

export interface PartidaFamiliar extends PartidaBase {
  tipo: 'familiar';
  familiarId: FamiliarId;
}

export type Partida = PartidaCategoria | PartidaFamiliar;

export interface DistribuidorState {
  montoTotal: number;
  modoInput: 'porcentaje' | 'monto';
  partidas: Partida[];
  familiares: Familiar[];
}

export type DistribuidorAction =
  | { type: 'SET_MONTO_TOTAL'; monto: number }
  | { type: 'SET_MODO'; modo: 'porcentaje' | 'monto' }
  | { type: 'ADD_PARTIDA' }
  | { type: 'REMOVE_PARTIDA'; id: PartidaId }
  | { type: 'UPDATE_PARTIDA_NOMBRE'; id: PartidaId; nombre: string }
  | { type: 'UPDATE_PARTIDA_VALOR'; id: PartidaId; valor: number }
  | { type: 'ADD_FAMILIAR'; nombre: string }
  | { type: 'REMOVE_FAMILIAR'; id: FamiliarId }
  | { type: 'GUARDAR' };

export const toPartidaId = (s: string): PartidaId => s as PartidaId;
export const toFamiliarId = (s: string): FamiliarId => s as FamiliarId;
