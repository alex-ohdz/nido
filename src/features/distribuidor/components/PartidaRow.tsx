'use client';

import { memo, useState } from 'react';
import { Icon } from '@/components/ui';
import { iconsMap } from '@/lib';
import type { DistribuidorAction, Partida } from '../types';

interface PartidaRowProps {
  partida: Partida;
  modoInput: 'porcentaje' | 'monto';
  dispatch: React.Dispatch<DistribuidorAction>;
}

export const PartidaRow = memo(function PartidaRow({ partida, modoInput, dispatch }: PartidaRowProps) {
  const committedValue = modoInput === 'monto' ? partida.monto : partida.porcentaje;
  const [localValue, setLocalValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const displayValue = isFocused ? localValue : committedValue.toFixed(2);

  const [prevModo, setPrevModo] = useState(modoInput);
  if (prevModo !== modoInput) {
    setPrevModo(modoInput);
    if (isFocused) setLocalValue(committedValue.toFixed(2));
  }

  function handleFocus() {
    setIsFocused(true);
    setLocalValue(committedValue.toFixed(2));
  }

  function handleBlur() {
    setIsFocused(false);
    const parsed = parseFloat(localValue);
    dispatch({ type: 'UPDATE_PARTIDA_VALOR', id: partida.id, valor: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 });
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={partida.nombre}
        onChange={e => dispatch({ type: 'UPDATE_PARTIDA_NOMBRE', id: partida.id, nombre: e.target.value })}
        maxLength={80}
        className="flex-1 min-w-0 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Nombre"
      />
      <div className="relative w-28">
        <input
          type="number"
          min="0"
          step="0.01"
          value={displayValue}
          onFocus={handleFocus}
          onChange={e => setLocalValue(e.target.value)}
          onBlur={handleBlur}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 pr-7 text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
          {modoInput === 'monto' ? '€' : '%'}
        </span>
      </div>
      <button
        onClick={() => dispatch({ type: 'REMOVE_PARTIDA', id: partida.id })}
        className="shrink-0 p-1.5 text-slate-400 hover:text-red-500 transition-colors"
        aria-label="Eliminar"
      >
        <Icon name={iconsMap.delete} size={14} />
      </button>
    </div>
  );
});
