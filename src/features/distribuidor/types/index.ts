export interface Familiar {
  id: string;
  nombre: string;
  saldoAcumulado: number;
}

export interface Partida {
  id: string;
  nombre: string;
  monto: number;
  porcentaje: number;
  tipo: 'categoria' | 'familiar';
  familiarId?: string;
}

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
  | { type: 'REMOVE_PARTIDA'; id: string }
  | { type: 'UPDATE_PARTIDA_NOMBRE'; id: string; nombre: string }
  | { type: 'UPDATE_PARTIDA_VALOR'; id: string; valor: number }
  | { type: 'ADD_FAMILIAR'; nombre: string }
  | { type: 'REMOVE_FAMILIAR'; id: string }
  | { type: 'GUARDAR' }
  | { type: 'LOAD'; payload: DistribuidorState };
