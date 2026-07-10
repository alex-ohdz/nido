import type { DistribuidorState, Familiar, Partida } from '../types';

const KEY = 'nido:distribuidor';

function isPartida(v: unknown): v is Partida {
  if (!v || typeof v !== 'object') return false;
  const p = v as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.nombre === 'string' &&
    typeof p.monto === 'number' &&
    Number.isFinite(p.monto) &&
    typeof p.porcentaje === 'number' &&
    Number.isFinite(p.porcentaje) &&
    (p.tipo === 'categoria' || p.tipo === 'familiar')
  );
}

function isFamiliar(v: unknown): v is Familiar {
  if (!v || typeof v !== 'object') return false;
  const f = v as Record<string, unknown>;
  return (
    typeof f.id === 'string' &&
    typeof f.nombre === 'string' &&
    typeof f.saldoAcumulado === 'number' &&
    Number.isFinite(f.saldoAcumulado)
  );
}

export function loadState(): DistribuidorState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (!p || typeof p !== 'object') return null;
    return {
      montoTotal: typeof p.montoTotal === 'number' && Number.isFinite(p.montoTotal) ? p.montoTotal : 0,
      modoInput: p.modoInput === 'porcentaje' ? 'porcentaje' : 'monto',
      partidas: Array.isArray(p.partidas) ? p.partidas.filter(isPartida) : [],
      familiares: Array.isArray(p.familiares) ? p.familiares.filter(isFamiliar) : [],
    };
  } catch {
    return null;
  }
}

export function saveState(state: DistribuidorState): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    const msg = err instanceof DOMException && err.name === 'QuotaExceededError'
      ? 'Storage quota exceeded'
      : 'Storage unavailable';
    return { ok: false, error: msg };
  }
}
