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

const months = [
  { value: "all", label: "Todos los meses" },
  { value: "0",  label: "Enero"      }, { value: "1",  label: "Febrero"    },
  { value: "2",  label: "Marzo"      }, { value: "3",  label: "Abril"      },
  { value: "4",  label: "Mayo"       }, { value: "5",  label: "Junio"      },
  { value: "6",  label: "Julio"      }, { value: "7",  label: "Agosto"     },
  { value: "8",  label: "Septiembre" }, { value: "9",  label: "Octubre"    },
  { value: "10", label: "Noviembre"  }, { value: "11", label: "Diciembre"  },
];

const selectClass =
  "w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-xs text-zinc-200 focus:outline-none focus:border-lime-400/60 transition-colors appearance-none cursor-pointer";

export function FiltersBar({ filters, categories, persons, onFilterChange }: FiltersBarProps) {
  const active = filters.month !== "all" || filters.category !== "all" || filters.person !== "all" || filters.searchText !== "";

  return (
    <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl p-4">
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">

        {/* Búsqueda */}
        <div className="relative">
          <Icon
            name={iconsMap.search}
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Buscar…"
            value={filters.searchText}
            onChange={(e) => onFilterChange({ ...filters, searchText: e.target.value })}
            className="w-full pl-8 pr-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 transition-colors"
          />
        </div>

        {/* Mes */}
        <select
          value={filters.month}
          onChange={(e) => onFilterChange({ ...filters, month: e.target.value })}
          className={selectClass}
        >
          {months.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>

        {/* Categoría */}
        <select
          value={filters.category}
          onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
          className={selectClass}
        >
          <option value="all">Todas las categorías</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>

        {/* Persona */}
        <div className="flex gap-2">
          <select
            value={filters.person}
            onChange={(e) => onFilterChange({ ...filters, person: e.target.value })}
            className={`${selectClass} flex-1`}
          >
            <option value="all">Todas las personas</option>
            {persons.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          {active && (
            <button
              onClick={() => onFilterChange({ month: "all", category: "all", person: "all", searchText: "" })}
              className="px-3 py-2 border border-zinc-700 text-zinc-500 text-xs rounded-lg hover:bg-zinc-800 hover:text-zinc-300 transition-colors whitespace-nowrap shrink-0"
              title="Limpiar filtros"
            >
              ✕
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
