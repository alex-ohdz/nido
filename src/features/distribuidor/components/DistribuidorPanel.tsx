'use client';

import { useState } from 'react';
import { Icon } from '@/components/ui';
import { iconsMap } from '@/lib';
import { useDistribuidor } from '../hooks/useDistribuidor';
import { PartidaRow } from './PartidaRow';
import { DistribucionChart } from './DistribucionChart';

export function DistribuidorPanel() {
  const { state, dispatch, sinAsignar, guardar } = useDistribuidor();
  const [nuevoFamiliar, setNuevoFamiliar] = useState('');
  const [guardadoOk, setGuardadoOk] = useState(false);

  const categorias = state.partidas.filter(p => p.tipo === 'categoria');
  const familiaresPartidas = state.partidas.filter(p => p.tipo === 'familiar');

  const sinAsignarColor =
    sinAsignar < 0 ? 'text-red-600 bg-red-50' :
    sinAsignar === 0 ? 'text-emerald-600 bg-emerald-50' :
    'text-amber-600 bg-amber-50';

  function handleGuardar() {
    guardar();
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 2000);
  }

  function handleAddFamiliar() {
    const nombre = nuevoFamiliar.trim();
    if (!nombre) return;
    dispatch({ type: 'ADD_FAMILIAR', nombre });
    setNuevoFamiliar('');
  }

  return (
    <div className="space-y-6">
      {/* Monto total + modo toggle */}
      <div className="rounded-xl border bg-white p-4 shadow-sm flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 flex-1 min-w-48">
          <label className="text-sm font-medium text-slate-700 whitespace-nowrap">Monto total</label>
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">€</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={state.montoTotal || ''}
              onChange={e => dispatch({ type: 'SET_MONTO_TOTAL', monto: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              className="w-full rounded-lg border border-slate-200 pl-7 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="flex rounded-lg border border-slate-200 overflow-hidden text-sm">
          <button
            onClick={() => dispatch({ type: 'SET_MODO', modo: 'monto' })}
            className={`px-4 py-2 flex items-center gap-1.5 transition-colors ${
              state.modoInput === 'monto'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Icon name={iconsMap.income} size={13} />
            € Monto
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_MODO', modo: 'porcentaje' })}
            className={`px-4 py-2 flex items-center gap-1.5 transition-colors border-l border-slate-200 ${
              state.modoInput === 'porcentaje'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Icon name={iconsMap.percent} size={13} />
            % Porcentaje
          </button>
        </div>
        <span className={`px-3 py-1.5 rounded-full text-sm font-semibold ${sinAsignarColor}`}>
          Sin asignar: € {sinAsignar.toFixed(2)}
        </span>
      </div>

      {/* Main content: rows + chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: categories + familiares */}
        <div className="space-y-6">
          {/* Categorías */}
          <div className="rounded-xl border bg-white p-4 shadow-sm space-y-3">
            <h2 className="font-semibold text-slate-700 text-sm uppercase tracking-wide">Categorías</h2>
            {categorias.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-2">Sin categorías</p>
            )}
            {categorias.map(partida => (
              <PartidaRow
                key={partida.id}
                partida={partida}
                modoInput={state.modoInput}
                dispatch={dispatch}
              />
            ))}
            <button
              onClick={() => dispatch({ type: 'ADD_PARTIDA' })}
              className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 transition-colors"
            >
              <Icon name={iconsMap.add} size={14} />
              Añadir categoría
            </button>
          </div>

          {/* Familiares */}
          <div className="rounded-xl border bg-white p-4 shadow-sm space-y-3">
            <h2 className="font-semibold text-slate-700 text-sm uppercase tracking-wide flex items-center gap-2">
              <Icon name={iconsMap.family} size={14} className="text-slate-500" />
              Familiares
            </h2>
            {state.familiares.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-2">Sin familiares añadidos</p>
            )}
            {state.familiares.map(familiar => {
              const partida = familiaresPartidas.find(p => p.familiarId === familiar.id);
              if (!partida) return null;
              const displayValue = state.modoInput === 'monto'
                ? partida.monto.toFixed(2)
                : partida.porcentaje.toFixed(2);
              return (
                <div key={familiar.id} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex-1 min-w-0 text-sm font-medium text-slate-700 truncate">
                      {familiar.nombre}
                    </span>
                    <div className="relative w-28">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={displayValue}
                        onChange={e => dispatch({
                          type: 'UPDATE_PARTIDA_VALOR',
                          id: partida.id,
                          valor: parseFloat(e.target.value) || 0,
                        })}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 pr-7 text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                        {state.modoInput === 'monto' ? '€' : '%'}
                      </span>
                    </div>
                    <button
                      onClick={() => dispatch({ type: 'REMOVE_FAMILIAR', id: familiar.id })}
                      className="shrink-0 p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                      aria-label="Eliminar familiar"
                    >
                      <Icon name={iconsMap.delete} size={14} />
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 pl-0.5">
                    Saldo acumulado: <span className="font-medium text-slate-600">€ {familiar.saldoAcumulado.toFixed(2)}</span>
                  </p>
                </div>
              );
            })}
            {/* Add familiar input */}
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={nuevoFamiliar}
                onChange={e => setNuevoFamiliar(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddFamiliar()}
                placeholder="Nombre del familiar"
                className="flex-1 min-w-0 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleAddFamiliar}
                disabled={!nuevoFamiliar.trim()}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-blue-600 hover:text-blue-700 disabled:opacity-40 transition-colors"
              >
                <Icon name={iconsMap.add} size={14} />
                Añadir
              </button>
            </div>
          </div>
        </div>

        {/* Right: chart */}
        <div>
          <DistribucionChart state={state} sinAsignar={sinAsignar} />
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          onClick={handleGuardar}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            guardadoOk
              ? 'bg-emerald-600 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          <Icon name={guardadoOk ? iconsMap.success : iconsMap.savings} size={16} />
          {guardadoOk ? 'Guardado' : 'Guardar distribución'}
        </button>
      </div>
    </div>
  );
}
