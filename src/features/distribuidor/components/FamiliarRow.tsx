'use client';

import { memo, useState } from 'react';
import { Icon } from '@/components/ui';
import { iconsMap } from '@/lib';
import type { DistribuidorAction, Familiar, Partida } from '../types';

interface FamiliarRowProps {
  familiar: Familiar;
  partida: Partida;
  modoInput: 'porcentaje' | 'monto';
  dispatch: React.Dispatch<DistribuidorAction>;
}

export const FamiliarRow = memo(function FamiliarRow({ familiar, partida, modoInput, dispatch }: FamiliarRowProps) {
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
    <div className="space-y-1">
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
});
