'use client';

import { memo } from 'react';
import { Icon } from '@/components/ui';
import { iconsMap } from '@/lib';
import { usePartidaInput } from '../hooks/usePartidaInput';
import { MontoInput } from './MontoInput';
import type { Category } from '@/features/finanzas/types';
import type { DistribuidorAction, PartidaCategoria } from '../types';

interface PartidaRowProps {
  partida: PartidaCategoria;
  categories: Category[];
  usedCategoryIds: Set<string>;
  modoInput: 'porcentaje' | 'monto';
  dispatch: React.Dispatch<DistribuidorAction>;
  recentAmounts: number[];
  onAmountCommit: (valor: number) => void;
  onDelete: () => void;
  highlighted?: boolean;
}

export const PartidaRow = memo(function PartidaRow({
  partida, categories, usedCategoryIds, modoInput, dispatch, recentAmounts, onAmountCommit, onDelete, highlighted,
}: PartidaRowProps) {
  const { displayValue, setLocalValue, handleFocus, handleBlur, commitValue } = usePartidaInput({
    partida,
    modoInput,
    dispatch,
    onCommit: onAmountCommit,
  });

  const disponibles = categories.filter(c => c.id === partida.categoryId || !usedCategoryIds.has(c.id));
  const committedValue = modoInput === 'monto' ? partida.monto : partida.porcentaje;
  const nombreCategoria = categories.find(c => c.id === partida.categoryId)?.name ?? 'categoría';

  return (
    <div className={`group flex items-center gap-2 -mx-2 px-2 py-1 rounded-lg transition-colors ${
      highlighted ? 'bg-zinc-800 ring-2 ring-lime-400/50' : 'hover:bg-zinc-800'
    }`}>
      <select
        value={partida.categoryId}
        onChange={e => dispatch({ type: 'SET_PARTIDA_CATEGORIA', id: partida.id, categoryId: e.target.value })}
        className="flex-1 min-w-0 rounded-lg border border-zinc-700 bg-zinc-950 text-zinc-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-lime-400"
      >
        <option value="">Elegir categoría…</option>
        {disponibles.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
      <MontoInput
        label={`Monto para ${nombreCategoria}`}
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
      <button
        onClick={onDelete}
        className="shrink-0 p-1.5 text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="Eliminar"
      >
        <Icon name={iconsMap.delete} size={14} />
      </button>
    </div>
  );
});
