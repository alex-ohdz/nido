'use client';

import { useSyncExternalStore } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { DistribuidorState } from '../types';

const COLORS = [
  '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#f97316', '#84cc16',
];

interface Props {
  state: DistribuidorState;
  sinAsignar: number;
}

const subscribe = () => () => {};

export function DistribucionChart({ state, sinAsignar }: Props) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  if (!mounted) {
    return <div className="h-64 rounded-xl bg-slate-50 animate-pulse" />;
  }

  if (state.montoTotal === 0) {
    return (
      <div className="h-64 rounded-xl border bg-white flex items-center justify-center">
        <p className="text-sm text-slate-400">Ingresa un monto total para ver el gráfico</p>
      </div>
    );
  }

  const totalAsignado = state.partidas.reduce((s, p) => s + p.monto, 0);

  const familiarMap = new Map(state.familiares.map(f => [f.id, f.nombre]));

  // Assign color by index in the full partidas array so colors stay stable when
  // a partida's monto changes between 0 and non-zero.
  const data = [
    ...state.partidas
      .map((p, i) => ({
        name: p.tipo === 'familiar'
          ? (familiarMap.get(p.familiarId ?? '') ?? p.nombre)
          : p.nombre,
        value: p.monto,
        color: COLORS[i % COLORS.length],
      }))
      .filter(entry => entry.value > 0),
    ...(sinAsignar > 0 ? [{ name: 'Sin asignar', value: sinAsignar, color: '#e2e8f0' }] : []),
  ];

  if (data.length === 0) {
    return (
      <div className="h-64 rounded-xl border bg-white flex items-center justify-center">
        <p className="text-sm text-slate-400">Asigna montos para ver el gráfico</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-white p-4">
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
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [`€ ${Number(value).toFixed(2)}`, '']}
            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 justify-center">
        {data.map((entry, i) => (
          <div key={i} className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="size-2.5 rounded-full shrink-0" style={{ background: entry.color }} />
            {entry.name}
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-slate-500">
        Asignado: <span className="font-semibold text-slate-700">€ {totalAsignado.toFixed(2)}</span>
        {' · '}Total: <span className="font-semibold text-slate-700">€ {state.montoTotal.toFixed(2)}</span>
      </p>
    </div>
  );
}
