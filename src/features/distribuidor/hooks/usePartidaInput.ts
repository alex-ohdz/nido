'use client';

import { useState } from 'react';
import type { DistribuidorAction, Partida } from '../types';

interface Options {
  partida: Partida;
  modoInput: 'porcentaje' | 'monto';
  dispatch: React.Dispatch<DistribuidorAction>;
  onCommit?: (valor: number) => void;
}

export function usePartidaInput({ partida, modoInput, dispatch, onCommit }: Options) {
  const committedValue = modoInput === 'monto' ? partida.monto : partida.porcentaje;
  const [localValue, setLocalValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const displayValue = isFocused ? localValue : committedValue.toFixed(2);

  function handleFocus() {
    setIsFocused(true);
    setLocalValue(committedValue.toFixed(2));
  }

  function commitValue(valor: number) {
    setLocalValue(valor.toFixed(2));
    if (valor !== committedValue) {
      dispatch({ type: 'UPDATE_PARTIDA_VALOR', id: partida.id, valor });
      onCommit?.(valor);
    }
  }

  function handleBlur() {
    setIsFocused(false);
    const parsed = parseFloat(localValue);
    const valor = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    commitValue(valor);
  }

  return { displayValue, setLocalValue, handleFocus, handleBlur, commitValue };
}
