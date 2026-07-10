import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadState, saveState } from './storage';
import { toFamiliarId, toPartidaId } from '../types';
import type { DistribuidorState } from '../types';

const validState: DistribuidorState = {
  montoTotal: 500,
  modoInput: 'monto',
  partidas: [
    { id: toPartidaId('p1'), nombre: 'Ahorro', monto: 100, porcentaje: 20, tipo: 'categoria' },
    { id: toPartidaId('p2'), nombre: 'Ana', monto: 50, porcentaje: 10, tipo: 'familiar', familiarId: toFamiliarId('f1') },
  ],
  familiares: [
    { id: toFamiliarId('f1'), nombre: 'Ana', saldoAcumulado: 50 },
  ],
};

describe('storage › loadState', () => {
  beforeEach(() => localStorage.clear());

  it('retorna null cuando localStorage está vacío', () => {
    expect(loadState()).toBeNull();
  });

  it('retorna null para JSON inválido', () => {
    localStorage.setItem('nido:distribuidor', 'no-json{');
    expect(loadState()).toBeNull();
  });

  it('retorna null si el valor no es un objeto', () => {
    localStorage.setItem('nido:distribuidor', '"cadena"');
    expect(loadState()).toBeNull();
  });

  it('restaura el estado completo válido', () => {
    localStorage.setItem('nido:distribuidor', JSON.stringify(validState));
    expect(loadState()).toEqual(validState);
  });

  it('filtra partidas con campos corruptos', () => {
    const corrupt = {
      ...validState,
      partidas: [
        ...validState.partidas,
        { id: 123, nombre: 'Malo', monto: 'x', porcentaje: 0, tipo: 'categoria' },
      ],
    };
    localStorage.setItem('nido:distribuidor', JSON.stringify(corrupt));
    expect(loadState()?.partidas).toHaveLength(2);
  });

  it('filtra familiares con saldoAcumulado no finito', () => {
    const corrupt = {
      ...validState,
      familiares: [
        ...validState.familiares,
        { id: 'f2', nombre: 'Bob', saldoAcumulado: Infinity },
      ],
    };
    localStorage.setItem('nido:distribuidor', JSON.stringify(corrupt));
    expect(loadState()?.familiares).toHaveLength(1);
  });

  it('usa 0 cuando montoTotal no es finito', () => {
    localStorage.setItem('nido:distribuidor', JSON.stringify({ ...validState, montoTotal: 'x' }));
    expect(loadState()?.montoTotal).toBe(0);
  });
});

describe('storage › saveState', () => {
  beforeEach(() => localStorage.clear());

  it('guarda el estado y devuelve ok:true', () => {
    const result = saveState(validState);
    expect(result.ok).toBe(true);
  });

  it('el estado guardado es recuperable con loadState', () => {
    saveState(validState);
    expect(loadState()).toEqual(validState);
  });

  it('devuelve ok:false con error en QuotaExceededError', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota', 'QuotaExceededError');
    });
    const result = saveState(validState);
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/quota/i);
    spy.mockRestore();
  });
});
