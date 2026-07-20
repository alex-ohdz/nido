'use client';

import { useState } from 'react';
import { Icon } from '@/components/ui';
import { iconsMap } from '@/lib';

interface MontoInputProps {
  label: string;
  displayValue: string | number;
  committedValue: number;
  suffix: '€' | '%';
  step: number;
  recentAmounts: number[];
  onFocus: () => void;
  onBlur: () => void;
  onChange: (value: string) => void;
  onCommitValue: (value: number) => void;
}

export function MontoInput({
  label, displayValue, committedValue, suffix, step, recentAmounts,
  onFocus, onBlur, onChange, onCommitValue,
}: MontoInputProps) {
  const [focused, setFocused] = useState(false);

  function handleFocus() {
    setFocused(true);
    onFocus();
  }

  function handleBlur() {
    window.setTimeout(() => setFocused(false), 120);
    onBlur();
  }

  function nudge(delta: number) {
    const next = Math.max(0, Math.round((committedValue + delta) * 100) / 100);
    onCommitValue(next);
  }

  return (
    <div className="relative shrink-0">
      <div className="flex items-stretch rounded-lg border border-zinc-700 overflow-hidden focus-within:ring-2 focus-within:ring-lime-400">
        <button
          type="button"
          tabIndex={-1}
          onClick={() => nudge(-step)}
          className="px-1.5 flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 text-zinc-500 hover:text-zinc-200 transition-colors focus:outline-none"
          aria-label="Disminuir"
        >
          <Icon name={iconsMap.remove} size={11} />
        </button>
        <div className="relative w-20">
          <input
            type="number"
            min="0"
            step="0.01"
            value={displayValue}
            onFocus={handleFocus}
            onChange={e => onChange(e.target.value)}
            onBlur={handleBlur}
            aria-label={label}
            className="w-full h-full bg-zinc-950 text-zinc-100 px-2 py-2 text-sm text-right font-mono tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
        </div>
        <button
          type="button"
          tabIndex={-1}
          onClick={() => nudge(step)}
          className="px-1.5 flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 text-zinc-500 hover:text-zinc-200 transition-colors focus:outline-none"
          aria-label="Aumentar"
        >
          <Icon name={iconsMap.add} size={11} />
        </button>
        <span className="flex items-center px-1.5 text-xs text-zinc-500 bg-zinc-900 border-l border-zinc-700">
          {suffix}
        </span>
      </div>

      {focused && recentAmounts.length > 0 && (
        <div className="absolute z-10 top-full mt-1 right-0 min-w-full bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl overflow-hidden">
          {recentAmounts.map(v => (
            <button
              key={v}
              type="button"
              onMouseDown={e => e.preventDefault()}
              onClick={() => onCommitValue(v)}
              className="w-full px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-700 text-right font-mono tabular-nums whitespace-nowrap transition-colors"
            >
              {v.toFixed(2)} {suffix}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
