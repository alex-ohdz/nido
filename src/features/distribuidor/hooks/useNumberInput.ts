'use client';

import { useState } from 'react';

export function useNumberInput(
  committedValue: number,
  onCommit: (value: number) => void,
) {
  const [localValue, setLocalValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const displayValue: string | number = isFocused ? localValue : (committedValue || '');

  function handleFocus() {
    setIsFocused(true);
    setLocalValue(committedValue ? committedValue.toFixed(2) : '');
  }

  function handleBlur() {
    setIsFocused(false);
    const parsed = parseFloat(localValue);
    const value = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    if (value !== committedValue) onCommit(value);
  }

  return {
    displayValue,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setLocalValue(e.target.value),
    handleFocus,
    handleBlur,
  };
}
