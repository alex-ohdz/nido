import type { DistribuidorState } from '../types';

const KEY = 'nido:distribuidor';

export function loadState(): DistribuidorState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (!p || typeof p !== 'object') return null;
    return {
      montoTotal: typeof p.montoTotal === 'number' ? p.montoTotal : 0,
      modoInput: p.modoInput === 'porcentaje' ? 'porcentaje' : 'monto',
      partidas: Array.isArray(p.partidas) ? p.partidas : [],
      familiares: Array.isArray(p.familiares) ? p.familiares : [],
    };
  } catch {
    return null;
  }
}

export function saveState(state: DistribuidorState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage quota exceeded or unavailable — fail silently
  }
}
