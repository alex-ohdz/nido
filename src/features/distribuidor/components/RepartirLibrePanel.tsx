'use client';

import { useMemo, useState } from 'react';
import { Icon } from '@/components/ui';
import { iconsMap } from '@/lib';
import { EPSILON_ASIGNACION } from '../types';
import type { Person, RepartoRatio } from '@/features/finanzas/types';

interface RepartirLibrePanelProps {
  persons: Person[];
  repartoRatios: RepartoRatio[];
  sinAsignar: number;
  repartiendo: boolean;
  onRepartir: (selections: { personId: string; ratio: number }[]) => Promise<boolean>;
}

export function RepartirLibrePanel({ persons, repartoRatios, sinAsignar, repartiendo, onRepartir }: RepartirLibrePanelProps) {
  const [open, setOpen] = useState(false);

  const ratioByPerson = useMemo(
    () => new Map(repartoRatios.map(r => [r.person_id, r.ratio])),
    [repartoRatios]
  );

  const [selections, setSelections] = useState<Record<string, { checked: boolean; ratio: number }>>({});

  function getSelection(personId: string) {
    return selections[personId] ?? {
      checked: ratioByPerson.has(personId),
      ratio: ratioByPerson.get(personId) ?? 0,
    };
  }

  function toggle(personId: string) {
    const current = getSelection(personId);
    setSelections(prev => ({ ...prev, [personId]: { ...current, checked: !current.checked } }));
  }

  function setRatio(personId: string, ratio: number) {
    const current = getSelection(personId);
    setSelections(prev => ({ ...prev, [personId]: { ...current, ratio } }));
  }

  const activeSelections = persons
    .map(p => ({ person: p, sel: getSelection(p.id) }))
    .filter(({ sel }) => sel.checked);

  const totalRatio = activeSelections.reduce((s, { sel }) => s + sel.ratio, 0);

  async function handleConfirm() {
    const ok = await onRepartir(activeSelections.map(({ person, sel }) => ({ personId: person.id, ratio: sel.ratio })));
    if (ok) setOpen(false);
  }

  if (persons.length === 0) return null;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        disabled={sinAsignar <= EPSILON_ASIGNACION}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-zinc-300 bg-zinc-800 border border-zinc-700 rounded-lg hover:bg-zinc-700 hover:border-zinc-600 disabled:opacity-40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40"
      >
        <Icon name={iconsMap.family} size={14} />
        Repartir sin asignar
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-800/60 bg-zinc-900 p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500">
          Repartir sin asignar · € {sinAsignar.toFixed(2)}
        </h2>
        <button
          onClick={() => setOpen(false)}
          className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40 rounded"
          aria-label="Cerrar"
        >
          <Icon name={iconsMap.close} size={14} />
        </button>
      </div>

      <div className="space-y-1">
        {persons.map(person => {
          const sel = getSelection(person.id);
          const monto = sinAsignar * (sel.ratio / 100);
          return (
            <div key={person.id} className="flex items-center gap-2 -mx-2 px-2 py-1 rounded-lg hover:bg-zinc-800 transition-colors">
              <input
                type="checkbox"
                checked={sel.checked}
                onChange={() => toggle(person.id)}
                className="size-4 rounded border-zinc-600 bg-zinc-800 accent-lime-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40"
              />
              <span className="flex-1 min-w-0 text-sm text-zinc-300 truncate">{person.name}</span>
              {sel.checked && (
                <span className="shrink-0 text-xs text-zinc-600 whitespace-nowrap">€ {monto.toFixed(2)}</span>
              )}
              <div className="relative w-20 shrink-0">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  disabled={!sel.checked}
                  value={sel.ratio || ''}
                  onChange={e => setRatio(person.id, Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                  placeholder="0"
                  aria-label={`Porcentaje para ${person.name}`}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 text-zinc-100 px-2 py-1.5 pr-6 text-sm text-right font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-lime-400 disabled:opacity-40"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-zinc-500 pointer-events-none">%</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60">
        <span className={`text-xs font-mono tabular-nums ${totalRatio > 100 ? 'text-red-400' : 'text-zinc-500'}`}>
          Total: {totalRatio}%
        </span>
        <button
          onClick={handleConfirm}
          disabled={repartiendo || activeSelections.length === 0 || totalRatio === 0 || totalRatio > 100}
          className="flex items-center gap-1.5 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-sm font-semibold rounded-lg disabled:opacity-40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40"
        >
          {repartiendo ? 'Repartiendo…' : 'Repartir'}
        </button>
      </div>
    </div>
  );
}
