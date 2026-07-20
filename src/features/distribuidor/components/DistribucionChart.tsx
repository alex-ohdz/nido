'use client';

import { memo, useMemo, useState, useSyncExternalStore } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { Category, SavingsGoal } from '@/features/finanzas/types';
import type { DistribuidorState, PartidaId } from '../types';

const COLORS = [
  '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#f97316', '#84cc16',
];

interface Props {
  state: DistribuidorState;
  sinAsignar: number;
  categories: Category[];
  goals: SavingsGoal[];
  onSliceClick?: (id: PartidaId) => void;
}

const subscribe = () => () => {};

const stableColorIndex = (id: string) =>
  Array.from(id).reduce((acc, c) => acc + c.charCodeAt(0), 0);

export const DistribucionChart = memo(function DistribucionChart({ state, sinAsignar, categories, goals, onSliceClick }: Props) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const [selectedId, setSelectedId] = useState<PartidaId | null>(null);

  const data = useMemo(() => {
    const categoryMap = new Map(categories.map(c => [c.id, c.name]));
    const goalMap = new Map(goals.map(g => [g.id, g.name]));

    return [
      ...state.partidasCategoria
        .filter(p => p.categoryId && p.monto > 0)
        .map(p => ({
          id: p.id,
          name: categoryMap.get(p.categoryId) ?? 'Categoría',
          value: p.monto,
          color: COLORS[stableColorIndex(p.id) % COLORS.length],
        })),
      ...[...state.partidasFamiliar, ...state.partidasAhorro]
        .filter(p => p.monto > 0)
        .map(p => ({
          id: p.id,
          name: goalMap.get(p.goalId) ?? 'Ahorro',
          value: p.monto,
          color: COLORS[stableColorIndex(p.id) % COLORS.length],
        })),
      ...(sinAsignar > 0 ? [{ id: null, name: 'Sin asignar', value: sinAsignar, color: '#3f3f46' }] : []),
    ];
  }, [state, sinAsignar, categories, goals]);

  if (!mounted) {
    return <div className="h-full min-h-72 rounded-xl bg-zinc-800/60 animate-pulse" />;
  }

  if (state.montoTotal === 0) {
    return (
      <div className="h-full min-h-72 rounded-xl border border-zinc-800/60 bg-zinc-900 flex items-center justify-center p-4">
        <p className="text-sm text-zinc-500 text-center">Ingresa un monto total para ver el gráfico</p>
      </div>
    );
  }

  const totalAsignado = state.montoTotal - sinAsignar;

  if (data.length === 0) {
    return (
      <div className="h-full min-h-72 rounded-xl border border-zinc-800/60 bg-zinc-900 flex items-center justify-center p-4">
        <p className="text-sm text-zinc-500 text-center">Asigna montos para ver el gráfico</p>
      </div>
    );
  }

  return (
    <div className="h-full rounded-xl border border-zinc-800/60 bg-zinc-900 p-5">
      <h2 className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1">Distribución visual</h2>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color}
                stroke={entry.id && entry.id === selectedId ? '#e4e4e7' : undefined}
                strokeWidth={entry.id && entry.id === selectedId ? 2 : 0}
                style={{
                  cursor: entry.id ? 'pointer' : 'default',
                  opacity: selectedId && entry.id !== selectedId ? 0.55 : 1,
                }}
                onClick={() => {
                  if (!entry.id) return;
                  setSelectedId(entry.id === selectedId ? null : entry.id);
                  onSliceClick?.(entry.id);
                }}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [`€ ${Number(value).toFixed(2)}`, '']}
            contentStyle={{ borderRadius: '8px', border: '1px solid #27272a', background: '#18181b', fontSize: '12px' }}
            labelStyle={{ color: '#e4e4e7' }}
            itemStyle={{ color: '#e4e4e7' }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center">
        {data.map((entry, i) => (
          <div key={i} className="flex items-center gap-1.5 text-xs text-zinc-400">
            <span className="size-2.5 rounded-full shrink-0" style={{ background: entry.color }} />
            {entry.name}
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-zinc-500">
        Asignado: <span className="font-semibold text-zinc-300 font-mono tabular-nums">€ {totalAsignado.toFixed(2)}</span>
        {' · '}Total: <span className="font-semibold text-zinc-300 font-mono tabular-nums">€ {state.montoTotal.toFixed(2)}</span>
      </p>
    </div>
  );
});
