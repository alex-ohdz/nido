import { describe, it, expect } from 'vitest';
import { reducer } from './useDistribuidor';
import { toFamiliarId, toPartidaId } from '../lib/storage';
import type { DistribuidorState } from '../types';

const base: DistribuidorState = {
  montoTotal: 1000,
  modoInput: 'monto',
  partidas: [
    { id: toPartidaId('p1'), nombre: 'Ahorro', monto: 200, porcentaje: 20, tipo: 'categoria' },
    { id: toPartidaId('p2'), nombre: 'Gastos', monto: 300, porcentaje: 30, tipo: 'categoria' },
  ],
  familiares: [],
};

describe('reducer › SET_MONTO_TOTAL', () => {
  it('en modo monto recalcula porcentajes manteniendo montos', () => {
    const next = reducer(base, { type: 'SET_MONTO_TOTAL', monto: 2000 });
    expect(next.montoTotal).toBe(2000);
    expect(next.partidas[0].monto).toBe(200);
    expect(next.partidas[0].porcentaje).toBe(10); // 200/2000*100
  });

  it('en modo porcentaje recalcula montos manteniendo porcentajes', () => {
    const state: DistribuidorState = { ...base, modoInput: 'porcentaje' };
    const next = reducer(state, { type: 'SET_MONTO_TOTAL', monto: 2000 });
    expect(next.montoTotal).toBe(2000);
    expect(next.partidas[0].porcentaje).toBe(20);
    expect(next.partidas[0].monto).toBe(400); // 20%*2000
  });

  it('con monto 0 en modo monto pone porcentajes a 0', () => {
    const next = reducer(base, { type: 'SET_MONTO_TOTAL', monto: 0 });
    expect(next.partidas.every(p => p.porcentaje === 0)).toBe(true);
  });
});

describe('reducer › UPDATE_PARTIDA_VALOR', () => {
  it('en modo monto actualiza monto y deriva porcentaje', () => {
    const next = reducer(base, { type: 'UPDATE_PARTIDA_VALOR', id: toPartidaId('p1'), valor: 500 });
    expect(next.partidas[0].monto).toBe(500);
    expect(next.partidas[0].porcentaje).toBe(50); // 500/1000*100
  });

  it('en modo porcentaje actualiza porcentaje y deriva monto', () => {
    const state: DistribuidorState = { ...base, modoInput: 'porcentaje' };
    const next = reducer(state, { type: 'UPDATE_PARTIDA_VALOR', id: toPartidaId('p1'), valor: 40 });
    expect(next.partidas[0].porcentaje).toBe(40);
    expect(next.partidas[0].monto).toBe(400); // 40%*1000
  });

  it('no modifica otras partidas', () => {
    const next = reducer(base, { type: 'UPDATE_PARTIDA_VALOR', id: toPartidaId('p1'), valor: 500 });
    expect(next.partidas[1]).toStrictEqual(base.partidas[1]);
  });
});

describe('reducer › ADD_FAMILIAR / REMOVE_FAMILIAR', () => {
  it('ADD_FAMILIAR crea familiar y partida vinculada', () => {
    const next = reducer(base, { type: 'ADD_FAMILIAR', nombre: 'Ana' });
    expect(next.familiares).toHaveLength(1);
    expect(next.familiares[0].nombre).toBe('Ana');
    expect(next.familiares[0].saldoAcumulado).toBe(0);
    const partida = next.partidas.find(p => p.tipo === 'familiar');
    expect(partida?.tipo === 'familiar' && partida.familiarId).toBe(next.familiares[0].id);
  });

  it('REMOVE_FAMILIAR elimina familiar y su partida', () => {
    const withFamiliar = reducer(base, { type: 'ADD_FAMILIAR', nombre: 'Ana' });
    const { id } = withFamiliar.familiares[0];
    const next = reducer(withFamiliar, { type: 'REMOVE_FAMILIAR', id });
    expect(next.familiares).toHaveLength(0);
    expect(next.partidas.find(p => p.tipo === 'familiar')).toBeUndefined();
  });
});

describe('reducer › GUARDAR', () => {
  it('acumula monto en saldoAcumulado del familiar', () => {
    let state = reducer(base, { type: 'ADD_FAMILIAR', nombre: 'Ana' });
    const familiarId = state.familiares[0].id;
    const partida = state.partidas.find(p => p.tipo === 'familiar' && p.familiarId === familiarId);
    if (!partida) throw new Error('partida not found');
    state = reducer(state, { type: 'UPDATE_PARTIDA_VALOR', id: partida.id, valor: 150 });
    const saved = reducer(state, { type: 'GUARDAR' });
    expect(saved.familiares[0].saldoAcumulado).toBe(150);
  });

  it('resetea montoTotal y montos de partidas a 0', () => {
    const saved = reducer(base, { type: 'GUARDAR' });
    expect(saved.montoTotal).toBe(0);
    expect(saved.partidas.every(p => p.monto === 0 && p.porcentaje === 0)).toBe(true);
  });

  it('acumula saldoAcumulado en llamadas sucesivas', () => {
    let state = reducer(base, { type: 'ADD_FAMILIAR', nombre: 'Ana' });
    const familiarId = state.familiares[0].id;
    const partidaId = state.partidas.find(
      p => p.tipo === 'familiar' && p.familiarId === familiarId
    )!.id;

    state = reducer(state, { type: 'SET_MONTO_TOTAL', monto: 1000 });
    state = reducer(state, { type: 'UPDATE_PARTIDA_VALOR', id: partidaId, valor: 100 });
    state = reducer(state, { type: 'GUARDAR' });

    state = reducer(state, { type: 'SET_MONTO_TOTAL', monto: 2000 });
    state = reducer(state, { type: 'UPDATE_PARTIDA_VALOR', id: partidaId, valor: 200 });
    state = reducer(state, { type: 'GUARDAR' });

    expect(state.familiares[0].saldoAcumulado).toBe(300);
  });
});
