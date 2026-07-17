'use client';

import { useEffect, useState } from 'react';

const DURATION_MS = 5000;
const RADIUS = 8;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function CountdownRing() {
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setFilled(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <svg width="20" height="20" viewBox="0 0 20 20" className="shrink-0 -rotate-90">
      <circle cx="10" cy="10" r={RADIUS} fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-700" />
      <circle
        cx="10" cy="10" r={RADIUS} fill="none" stroke="currentColor" strokeWidth="2"
        className="text-lime-400"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={filled ? 0 : CIRCUMFERENCE}
        strokeLinecap="round"
        style={{ transition: `stroke-dashoffset ${DURATION_MS}ms linear` }}
      />
    </svg>
  );
}

interface UndoToastProps {
  label: string;
  onUndo: () => void;
}

export function UndoToast({ label, onUndo }: UndoToastProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl shadow-2xl">
      <CountdownRing />
      <span className="text-sm text-zinc-200 whitespace-nowrap">
        Eliminado <span className="text-zinc-400">&quot;{label}&quot;</span>
      </span>
      <button
        type="button"
        onClick={onUndo}
        className="text-sm font-semibold text-lime-400 hover:text-lime-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40 rounded px-1"
      >
        Deshacer
      </button>
    </div>
  );
}

interface UndoToastStackProps {
  items: { id: string; label: string }[];
  onUndo: (id: string) => void;
}

export function UndoToastStack({ items, onUndo }: UndoToastStackProps) {
  if (items.length === 0) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2">
      {items.map(item => (
        <UndoToast key={item.id} label={item.label} onUndo={() => onUndo(item.id)} />
      ))}
    </div>
  );
}
