'use client';

import { memo } from 'react';
import { usePartidaInput } from '../hooks/usePartidaInput';
import { MontoInput } from './MontoInput';
import type { SavingsGoal } from '@/features/finanzas/types';
import type { DistribuidorAction, PartidaFamiliar } from '../types';

interface FamiliarRowProps {
  goal: SavingsGoal;
  partida: PartidaFamiliar;
  modoInput: 'porcentaje' | 'monto';
  dispatch: React.Dispatch<DistribuidorAction>;
  recentAmounts: number[];
  onAmountCommit: (valor: number) => void;
  highlighted?: boolean;
}

export const FamiliarRow = memo(function FamiliarRow({
  goal, partida, modoInput, dispatch, recentAmounts, onAmountCommit, highlighted,
}: FamiliarRowProps) {
  const { displayValue, setLocalValue, handleFocus, handleBlur, commitValue } = usePartidaInput({
    partida,
    modoInput,
    dispatch,
    onCommit: onAmountCommit,
  });

  const committedValue = modoInput === 'monto' ? partida.monto : partida.porcentaje;

  return (
    <div className={`flex items-center gap-2 -mx-2 px-2 py-1 rounded-lg transition-colors ${
      highlighted ? 'bg-zinc-800 ring-2 ring-lime-400/50' : 'hover:bg-zinc-800'
    }`}>
      <span className="flex-1 min-w-0 text-sm font-medium text-zinc-300 truncate">
        {goal.name}
      </span>
      <span className="shrink-0 text-xs text-zinc-600 whitespace-nowrap">
        · € {goal.accumulated.toFixed(2)} acumulado
      </span>
      <MontoInput
        label={`Monto para ${goal.name}`}
        displayValue={displayValue}
        committedValue={committedValue}
        suffix={modoInput === 'monto' ? '€' : '%'}
        step={modoInput === 'monto' ? 10 : 5}
        recentAmounts={recentAmounts}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={setLocalValue}
        onCommitValue={commitValue}
      />
    </div>
  );
});
