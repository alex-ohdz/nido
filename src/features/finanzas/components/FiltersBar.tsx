"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { Category } from "../types";

interface FiltersBarProps {
  filters: {
    month: string;
    category: string;
    person: string;
    searchText: string;
  };
  categories: Category[];
  onFilterChange: (filters: { month: string; category: string; person: string; searchText: string }) => void;
}

const months = [
  { value: "all", label: "Todos los meses" },
  { value: "0", label: "Enero" },
  { value: "1", label: "Febrero" },
  { value: "2", label: "Marzo" },
  { value: "3", label: "Abril" },
  { value: "4", label: "Mayo" },
  { value: "5", label: "Junio" },
  { value: "6", label: "Julio" },
  { value: "7", label: "Agosto" },
  { value: "8", label: "Septiembre" },
  { value: "9", label: "Octubre" },
  { value: "10", label: "Noviembre" },
  { value: "11", label: "Diciembre" },
];

export function FiltersBar({ filters, categories, onFilterChange }: FiltersBarProps) {
  return (
    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
      <div className="grid gap-4 md:grid-cols-4">
        {/* Búsqueda */}
        <div className="relative">
          <Icon
            name={iconsMap.search}
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Buscar..."
            value={filters.searchText}
            onChange={(e) => onFilterChange({ ...filters, searchText: e.target.value })}
            className="w-full pl-10 pr-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        {/* Mes */}
        <select
          value={filters.month}
          onChange={(e) => onFilterChange({ ...filters, month: e.target.value })}
          className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
        >
          {months.map((month) => (
            <option key={month.value} value={month.value}>
              {month.label}
            </option>
          ))}
        </select>

        {/* Categoría */}
        <select
          value={filters.category}
          onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
          className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
        >
          <option value="all">Todas las categorías</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        {/* Persona */}
        <select
          value={filters.person}
          onChange={(e) => onFilterChange({ ...filters, person: e.target.value })}
          className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
        >
          <option value="all">Todas las personas</option>
          <option value="Ivett">Ivett</option>
          <option value="Alex">Alex</option>
        </select>
      </div>
    </div>
  );
}
