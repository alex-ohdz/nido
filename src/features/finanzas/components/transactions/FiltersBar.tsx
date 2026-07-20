"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { Category, Person } from "../../types";

interface FiltersBarProps {
  filters: { month: string; category: string; person: string; searchText: string };
  categories: Category[];
  persons: Person[];
  onFilterChange: (filters: FiltersBarProps["filters"]) => void;
}

const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

// Last 24 months, most recent first — a specific year-month (not "every June, any year").
function recentMonthOptions(now: Date) {
  const options = [{ value: "all", label: "Mes" }];
  let y = now.getFullYear();
  let m = now.getMonth(); // 0-11
  for (let i = 0; i < 24; i++) {
    const value = `${y}-${String(m + 1).padStart(2, "0")}`;
    options.push({ value, label: `${MONTH_NAMES[m]} ${y}` });
    m -= 1;
    if (m < 0) { m = 11; y -= 1; }
  }
  return options;
}

const sel =
  "py-1.5 px-2.5 bg-zinc-800 border border-zinc-700/60 rounded-lg text-xs text-zinc-300 focus:outline-none focus:border-lime-400/60 transition-colors appearance-none cursor-pointer";

export function FiltersBar({ filters, categories, persons, onFilterChange }: FiltersBarProps) {
  const months = recentMonthOptions(new Date());
  const active =
    filters.month !== "all" ||
    filters.category !== "all" ||
    filters.person !== "all" ||
    filters.searchText !== "";

  return (
    <div className="flex items-center gap-2 flex-1 min-w-0">

      <div className="relative">
        <Icon
          name={iconsMap.search}
          size={12}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
        />
        <input
          type="text"
          placeholder="Buscar…"
          value={filters.searchText}
          onChange={(e) => onFilterChange({ ...filters, searchText: e.target.value })}
          className="w-36 pl-7 pr-2.5 py-1.5 bg-zinc-800 border border-zinc-700/60 rounded-lg text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 transition-colors"
        />
      </div>

      <select
        value={filters.month}
        onChange={(e) => onFilterChange({ ...filters, month: e.target.value })}
        className={sel}
      >
        {months.map((m) => (
          <option key={m.value} value={m.value}>{m.label}</option>
        ))}
      </select>

      <select
        value={filters.category}
        onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
        className={sel}
      >
        <option value="all">Categoría</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>

      <select
        value={filters.person}
        onChange={(e) => onFilterChange({ ...filters, person: e.target.value })}
        className={sel}
      >
        <option value="all">Persona</option>
        {persons.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>

      {active && (
        <button
          onClick={() => onFilterChange({ month: "all", category: "all", person: "all", searchText: "" })}
          className="p-1.5 border border-zinc-700/60 text-zinc-500 rounded-lg hover:bg-zinc-800 hover:text-zinc-300 transition-colors shrink-0"
          title="Limpiar filtros"
        >
          <Icon name={iconsMap.close} size={11} />
        </button>
      )}
    </div>
  );
}
