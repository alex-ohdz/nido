'use client';

import { useState } from 'react';
import type { DistribuidorAction, Partida } from '../types';

interface Options {
  partida: Partida;
  modoInput: 'porcentaje' | 'monto';
  dispatch: React.Dispatch<DistribuidorAction>;
}

export function usePartidaInput({ partida, modoInput, dispatch }: Options) {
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
    dispatch({
      type: 'UPDATE_PARTIDA_VALOR',
      id: partida.id,
      valor: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
    });
  }

  return { displayValue, setLocalValue, handleFocus, handleBlur };
}
