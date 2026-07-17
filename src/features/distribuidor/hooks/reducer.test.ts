import { describe, it, expect } from 'vitest';
import { reducer } from './reducer';
import { toPartidaId } from '../types';
import type { DistribuidorState } from '../types';

const base: DistribuidorState = {
  montoTotal: 1000,
  modoInput: 'monto',
  partidasCategoria: [
    { id: toPartidaId('p1'), tipo: 'categoria', categoryId: 'cat-ahorro', monto: 200, porcentaje: 20 },
    { id: toPartidaId('p2'), tipo: 'categoria', categoryId: 'cat-gastos', monto: 300, porcentaje: 30 },
  ],
  partidasFamiliar: [],
  partidasAhorro: [],
};

describe('reducer › SET_MONTO_TOTAL', () => {
  it('en modo monto recalcula porcentajes manteniendo montos', () => {
    const next = reducer(base, { type: 'SET_MONTO_TOTAL', monto: 2000 });
    expect(next.montoTotal).toBe(2000);
    expect(next.partidasCategoria[0].monto).toBe(200);
    expect(next.partidasCategoria[0].porcentaje).toBe(10); // 200/2000*100
  });

  it('en modo porcentaje recalcula montos manteniendo porcentajes', () => {
    const state: DistribuidorState = { ...base, modoInput: 'porcentaje' };
    const next = reducer(state, { type: 'SET_MONTO_TOTAL', monto: 2000 });
    expect(next.montoTotal).toBe(2000);
    expect(next.partidasCategoria[0].porcentaje).toBe(20);
    expect(next.partidasCategoria[0].monto).toBe(400); // 20%*2000
  });

  it('con monto 0 en modo monto pone porcentajes a 0', () => {
    const next = reducer(base, { type: 'SET_MONTO_TOTAL', monto: 0 });
    expect(next.partidasCategoria.every(p => p.porcentaje === 0)).toBe(true);
  });
});

describe('reducer › ADD_PARTIDA_CATEGORIA / REMOVE_PARTIDA_CATEGORIA / SET_PARTIDA_CATEGORIA', () => {
  it('ADD_PARTIDA_CATEGORIA agrega una partida sin categoría elegida', () => {
    const next = reducer(base, { type: 'ADD_PARTIDA_CATEGORIA' });
    expect(next.partidasCategoria).toHaveLength(3);
    expect(next.partidasCategoria[2].categoryId).toBe('');
  });

  it('SET_PARTIDA_CATEGORIA asigna la categoría elegida', () => {
    const withNew = reducer(base, { type: 'ADD_PARTIDA_CATEGORIA' });
    const id = withNew.partidasCategoria[2].id;
    const next = reducer(withNew, { type: 'SET_PARTIDA_CATEGORIA', id, categoryId: 'cat-ocio' });
    expect(next.partidasCategoria[2].categoryId).toBe('cat-ocio');
  });

  it('REMOVE_PARTIDA_CATEGORIA elimina la partida', () => {
    const next = reducer(base, { type: 'REMOVE_PARTIDA_CATEGORIA', id: toPartidaId('p1') });
    expect(next.partidasCategoria).toHaveLength(1);
    expect(next.partidasCategoria[0].id).toBe(toPartidaId('p2'));
  });
});

describe('reducer › ADD_PARTIDA_AHORRO / REMOVE_PARTIDA_AHORRO / SET_PARTIDA_AHORRO', () => {
  it('ADD_PARTIDA_AHORRO agrega una partida sin meta elegida', () => {
    const next = reducer(base, { type: 'ADD_PARTIDA_AHORRO' });
    expect(next.partidasAhorro).toHaveLength(1);
    expect(next.partidasAhorro[0].goalId).toBe('');
  });

  it('SET_PARTIDA_AHORRO asigna la meta elegida', () => {
    const withNew = reducer(base, { type: 'ADD_PARTIDA_AHORRO' });
    const id = withNew.partidasAhorro[0].id;
    const next = reducer(withNew, { type: 'SET_PARTIDA_AHORRO', id, goalId: 'goal-vacaciones' });
    expect(next.partidasAhorro[0].goalId).toBe('goal-vacaciones');
  });

  it('REMOVE_PARTIDA_AHORRO elimina la partida', () => {
    const withNew = reducer(base, { type: 'ADD_PARTIDA_AHORRO' });
    const id = withNew.partidasAhorro[0].id;
    const next = reducer(withNew, { type: 'REMOVE_PARTIDA_AHORRO', id });
    expect(next.partidasAhorro).toHaveLength(0);
  });
});

describe('reducer › UPDATE_PARTIDA_VALOR', () => {
  it('en modo monto actualiza monto y deriva porcentaje', () => {
    const next = reducer(base, { type: 'UPDATE_PARTIDA_VALOR', id: toPartidaId('p1'), valor: 500 });
    expect(next.partidasCategoria[0].monto).toBe(500);
    expect(next.partidasCategoria[0].porcentaje).toBe(50); // 500/1000*100
  });

  it('en modo porcentaje actualiza porcentaje y deriva monto', () => {
    const state: DistribuidorState = { ...base, modoInput: 'porcentaje' };
    const next = reducer(state, { type: 'UPDATE_PARTIDA_VALOR', id: toPartidaId('p1'), valor: 40 });
    expect(next.partidasCategoria[0].porcentaje).toBe(40);
    expect(next.partidasCategoria[0].monto).toBe(400); // 40%*1000
  });

  it('no modifica otras partidas', () => {
    const next = reducer(base, { type: 'UPDATE_PARTIDA_VALOR', id: toPartidaId('p1'), valor: 500 });
    expect(next.partidasCategoria[1]).toStrictEqual(base.partidasCategoria[1]);
  });

  it('también actualiza partidas de familiar por id', () => {
    const state: DistribuidorState = {
      ...base,
      partidasFamiliar: [{ id: toPartidaId('f1'), tipo: 'familiar', goalId: 'goal-1', monto: 0, porcentaje: 0 }],
    };
    const next = reducer(state, { type: 'UPDATE_PARTIDA_VALOR', id: toPartidaId('f1'), valor: 150 });
    expect(next.partidasFamiliar[0].monto).toBe(150);
    expect(next.partidasFamiliar[0].porcentaje).toBe(15);
  });
});

describe('reducer › SYNC_FAMILIARES', () => {
  it('crea una partida por cada persona nueva', () => {
    const next = reducer(base, { type: 'SYNC_FAMILIARES', goalIds: ['a', 'b'] });
    expect(next.partidasFamiliar).toHaveLength(2);
    expect(next.partidasFamiliar.map(p => p.goalId).sort()).toEqual(['a', 'b']);
  });

  it('conserva el monto de una persona ya presente', () => {
    let state = reducer(base, { type: 'SYNC_FAMILIARES', goalIds: ['a', 'b'] });
    state = reducer(state, { type: 'UPDATE_PARTIDA_VALOR', id: state.partidasFamiliar[0].id, valor: 100 });
    const next = reducer(state, { type: 'SYNC_FAMILIARES', goalIds: ['a', 'b'] });
    expect(next.partidasFamiliar.find(p => p.goalId === 'a')?.monto).toBe(100);
  });

  it('quita la partida de una persona eliminada', () => {
    const withTwo = reducer(base, { type: 'SYNC_FAMILIARES', goalIds: ['a', 'b'] });
    const next = reducer(withTwo, { type: 'SYNC_FAMILIARES', goalIds: ['a'] });
    expect(next.partidasFamiliar).toHaveLength(1);
    expect(next.partidasFamiliar[0].goalId).toBe('a');
  });
});

describe('reducer › APPLY_REPARTO', () => {
  it('crea partidas de ahorro nuevas para cada goal repartido', () => {
    const next = reducer(base, {
      type: 'APPLY_REPARTO',
      entries: [{ goalId: 'goal-yo', monto: 300 }, { goalId: 'goal-pareja', monto: 200 }],
    });
    expect(next.partidasAhorro).toHaveLength(2);
    expect(next.partidasAhorro.find(p => p.goalId === 'goal-yo')?.monto).toBe(300);
    expect(next.partidasAhorro.find(p => p.goalId === 'goal-yo')?.porcentaje).toBe(30);
    expect(next.partidasAhorro.find(p => p.goalId === 'goal-pareja')?.monto).toBe(200);
  });

  it('actualiza el monto si el goal ya tenía una partida', () => {
    const withOne = reducer(base, { type: 'APPLY_REPARTO', entries: [{ goalId: 'goal-yo', monto: 100 }] });
    const next = reducer(withOne, { type: 'APPLY_REPARTO', entries: [{ goalId: 'goal-yo', monto: 400 }] });
    expect(next.partidasAhorro).toHaveLength(1);
    expect(next.partidasAhorro[0].monto).toBe(400);
  });
});

describe('reducer › PREFILL', () => {
  const empty: DistribuidorState = {
    montoTotal: 0,
    modoInput: 'monto',
    partidasCategoria: [],
    partidasFamiliar: [{ id: toPartidaId('f1'), tipo: 'familiar', goalId: 'goal-mama', monto: 0, porcentaje: 0 }],
    partidasAhorro: [],
  };

  it('precarga montoTotal, categorías y ahorros cuando el borrador está vacío', () => {
    const next = reducer(empty, {
      type: 'PREFILL',
      montoTotal: 1000,
      categoria: [{ categoryId: 'cat-ahorro', monto: 200, porcentaje: 20 }],
      familiar: [{ goalId: 'goal-mama', monto: 50, porcentaje: 5 }],
      ahorro: [{ goalId: 'goal-vacaciones', monto: 100, porcentaje: 10 }],
    });
    expect(next.montoTotal).toBe(1000);
    expect(next.partidasCategoria).toHaveLength(1);
    expect(next.partidasCategoria[0].categoryId).toBe('cat-ahorro');
    expect(next.partidasAhorro).toHaveLength(1);
    expect(next.partidasAhorro[0].goalId).toBe('goal-vacaciones');
    expect(next.partidasFamiliar[0].monto).toBe(50);
  });

  it('no hace nada si el borrador ya tiene datos', () => {
    const next = reducer(base, {
      type: 'PREFILL',
      montoTotal: 999,
      categoria: [{ categoryId: 'cat-otra', monto: 1, porcentaje: 1 }],
      familiar: [],
      ahorro: [],
    });
    expect(next).toBe(base);
  });
});

describe('reducer › RESET', () => {
  it('resetea montoTotal y montos de partidas a 0, conserva selección de categoría/persona', () => {
    let state = reducer(base, { type: 'SYNC_FAMILIARES', goalIds: ['a'] });
    state = reducer(state, { type: 'UPDATE_PARTIDA_VALOR', id: state.partidasFamiliar[0].id, valor: 150 });
    const saved = reducer(state, { type: 'RESET' });
    expect(saved.montoTotal).toBe(0);
    expect(saved.partidasCategoria.every(p => p.monto === 0 && p.porcentaje === 0)).toBe(true);
    expect(saved.partidasFamiliar.every(p => p.monto === 0 && p.porcentaje === 0)).toBe(true);
    expect(saved.partidasCategoria[0].categoryId).toBe('cat-ahorro');
    expect(saved.partidasFamiliar[0].goalId).toBe('a');
  });
});
