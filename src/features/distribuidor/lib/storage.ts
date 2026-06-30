import type { DistribuidorState } from '../types';

const KEY = 'nido:distribuidor';

export function loadState(): DistribuidorState | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as DistribuidorState) : null;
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
