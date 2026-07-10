import type { DistribuidorState, Familiar, FamiliarId, Partida, PartidaFamiliar } from '../types';

const KEY = 'nido:distribuidor';

function isPartida(v: unknown): v is Partida {
  if (!v || typeof v !== 'object') return false;
  const p = v as Record<string, unknown>;
  if (
    typeof p.id !== 'string' ||
    typeof p.nombre !== 'string' ||
    typeof p.monto !== 'number' ||
    !Number.isFinite(p.monto) ||
    typeof p.porcentaje !== 'number' ||
    !Number.isFinite(p.porcentaje)
  ) return false;
  if (p.tipo === 'categoria') return true;
  if (p.tipo === 'familiar') return typeof p.familiarId === 'string';
  return false;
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
    const partidas: Partida[] = Array.isArray(p.partidas)
      ? (p.partidas as unknown[]).filter(isPartida)
      : [];
    const allFamiliares = Array.isArray(p.familiares)
      ? (p.familiares as unknown[]).filter(isFamiliar)
      : [];
    const familiarIdsWithPartida = new Set(
      partidas
        .filter((q): q is PartidaFamiliar => q.tipo === 'familiar')
        .map(q => q.familiarId)
    );
    return {
      montoTotal: typeof p.montoTotal === 'number' && Number.isFinite(p.montoTotal) ? p.montoTotal : 0,
      modoInput: p.modoInput === 'porcentaje' ? 'porcentaje' : 'monto',
      partidas,
      familiares: allFamiliares.filter(f => familiarIdsWithPartida.has(f.id as FamiliarId)),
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

