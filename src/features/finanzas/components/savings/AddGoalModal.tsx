"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import type { SavingsGoal } from "../../types";

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<SavingsGoal, "id" | "user_id" | "household_id" | "accumulated" | "completed" | "completed_at" | "pinned" | "created_at" | "updated_at">) => void;
  editingGoal?: SavingsGoal;
}

const inputClass =
  "w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 transition-colors";

const labelClass = "block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5";

const ICON_GROUPS = [
  {
    label: "Hogar",
    icons: [
      { icon: "mdi:home",            label: "Casa"        },
      { icon: "mdi:sofa",            label: "Muebles"     },
      { icon: "mdi:tree",            label: "Jardín"      },
      { icon: "mdi:tools",           label: "Reformas"    },
    ],
  },
  {
    label: "Familia",
    icons: [
      { icon: "mdi:account-group",           label: "Familia"     },
      { icon: "mdi:baby-carriage",           label: "Bebé"        },
      { icon: "mdi:human-male-female",       label: "Pareja"      },
      { icon: "mdi:dog",                     label: "Mascota"     },
      { icon: "mdi:ring",                    label: "Boda"        },
      { icon: "mdi:gift",                    label: "Regalo"      },
      { icon: "mdi:cake-variant",            label: "Celebración" },
      { icon: "mdi:human-male-female-child", label: "Hijos"       },
    ],
  },
  {
    label: "Viajes",
    icons: [
      { icon: "mdi:airplane",        label: "Avión"       },
      { icon: "mdi:car",             label: "Coche"       },
      { icon: "mdi:train",           label: "Tren"        },
      { icon: "mdi:map-marker",      label: "Destino"     },
    ],
  },
  {
    label: "Educación y trabajo",
    icons: [
      { icon: "mdi:school",          label: "Estudios"    },
      { icon: "mdi:laptop",          label: "Tecnología"  },
      { icon: "mdi:briefcase",       label: "Negocio"     },
      { icon: "mdi:book-open-variant", label: "Libros"    },
    ],
  },
  {
    label: "Salud y ocio",
    icons: [
      { icon: "mdi:heart",           label: "Salud"       },
      { icon: "mdi:dumbbell",        label: "Deporte"     },
      { icon: "mdi:camera",          label: "Fotografía"  },
      { icon: "mdi:music",           label: "Música"      },
    ],
  },
  {
    label: "Finanzas",
    icons: [
      { icon: "mdi:piggy-bank",      label: "Ahorro"      },
      { icon: "mdi:shield",          label: "Emergencia"  },
      { icon: "mdi:trophy",          label: "Meta"        },
      { icon: "mdi:star",            label: "Favorito"    },
    ],
  },
];

function groupForIcon(ic: string): string {
  return ICON_GROUPS.find((g) => g.icons.some((i) => i.icon === ic))?.label ?? ICON_GROUPS[0].label;
}

const priorityLabel: Record<"high" | "medium" | "low", string> = { high: "Alta", medium: "Media", low: "Baja" };
const priorityActive: Record<"high" | "medium" | "low", string> = {
  high:   "bg-red-400/10 text-red-400",
  medium: "bg-amber-400/10 text-amber-400",
  low:    "bg-zinc-700 text-zinc-300",
};

export function AddGoalModal({ isOpen, onClose, onSubmit, editingGoal }: AddGoalModalProps) {
  const [name, setName]               = useState("");
  const [description, setDescription] = useState("");
  const [target, setTarget]           = useState("");
  const [priority, setPriority]       = useState<"high" | "medium" | "low">("medium");
  const [icon, setIcon]               = useState("mdi:piggy-bank");
  const [dueDate, setDueDate]         = useState("");
  const [esFamiliar, setEsFamiliar]   = useState(false);
  const [iconGroup, setIconGroup]     = useState(groupForIcon("mdi:piggy-bank"));

  useEffect(() => {
    if (editingGoal) {
      setName(editingGoal.name);
      setDescription(editingGoal.description || "");
      setTarget(editingGoal.target != null ? editingGoal.target.toString() : "");
      setPriority(editingGoal.priority);
      setIcon(editingGoal.icon);
      setDueDate(editingGoal.due_date || "");
      setEsFamiliar(editingGoal.es_familiar);
      setIconGroup(groupForIcon(editingGoal.icon));
    } else {
      setName(""); setDescription(""); setTarget("");
      setPriority("medium"); setIcon("mdi:piggy-bank"); setDueDate("");
      setEsFamiliar(false);
      setIconGroup(groupForIcon("mdi:piggy-bank"));
    }
  }, [editingGoal, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      description: description || null,
      target:      target ? parseFloat(target) : null,
      priority,
      icon,
      due_date:    dueDate || null,
      es_familiar: esFamiliar,
      person_id:   editingGoal?.person_id ?? null,
    });
    onClose();
  };

  if (!isOpen) return null;

  const activeIcons = ICON_GROUPS.find((g) => g.label === iconGroup)?.icons ?? ICON_GROUPS[0].icons;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-md mx-4 max-h-[90vh] flex flex-col">

        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60 shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              {editingGoal ? "Editar objetivo" : "Nuevo objetivo"}
            </h2>
            <p className="text-[10px] text-zinc-500 mt-0.5">Define tu meta de ahorro</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40">
            <Icon name={iconsMap.close} size={16} className="text-zinc-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4 overflow-y-auto flex-1 min-h-0">

          {/* Nombre */}
          <div>
            <label className={labelClass}>Nombre</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              required className={inputClass} placeholder="Ej: Vacaciones en Italia" />
          </div>

          {/* Descripción */}
          <div>
            <label className={labelClass}>
              Descripción <span className="normal-case text-zinc-700">(opcional)</span>
            </label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
              className={inputClass} placeholder="Detalles adicionales…" />
          </div>

          {/* Meta + Fecha */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>
                Meta <span className="normal-case text-zinc-700">(€, opcional)</span>
              </label>
              <input
                type="number" step="0.01" min="0" value={target}
                onChange={(e) => setTarget(e.target.value)}
                className={inputClass} placeholder="Sin límite"
              />
            </div>
            <div>
              <label className={labelClass}>
                Fecha límite <span className="normal-case text-zinc-700">(opcional)</span>
              </label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                className={inputClass} />
            </div>
          </div>

          {/* Prioridad + Familiar */}
          <div className="flex items-start gap-2">
            <div className="flex-1">
              <label className={labelClass}>Prioridad</label>
              <div className="flex gap-1 p-0.5 bg-zinc-800/50 rounded-lg">
                {(["high", "medium", "low"] as const).map((p) => (
                  <button key={p} type="button" onClick={() => setPriority(p)}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40 ${
                      priority === p ? priorityActive[p] : "text-zinc-600 hover:text-zinc-400"
                    }`}>
                    {priorityLabel[p]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelClass}>Familiar</label>
              <div className="flex items-center h-9">
                <button
                  type="button"
                  role="switch"
                  aria-checked={esFamiliar}
                  onClick={() => setEsFamiliar(!esFamiliar)}
                  className={`flex items-center w-9 h-5 px-0.5 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40 ${
                    esFamiliar ? "bg-lime-400/30" : "bg-zinc-700"
                  }`}
                >
                  <span
                    className={`size-4 rounded-full bg-zinc-300 transition-transform ${
                      esFamiliar ? "translate-x-4 bg-lime-400" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Icono — un grupo a la vez, tabs compactos */}
          <div>
            <label className={labelClass}>Icono</label>
            <div className="flex flex-wrap gap-1 mb-2">
              {ICON_GROUPS.map((group) => (
                <button
                  key={group.label} type="button" onClick={() => setIconGroup(group.label)}
                  className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40 ${
                    iconGroup === group.label
                      ? "bg-zinc-700 text-zinc-100"
                      : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  {group.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 min-h-19 content-start">
              {activeIcons.map(({ icon: ic, label }) => (
                <button
                  key={ic} type="button" onClick={() => setIcon(ic)} title={label}
                  className={`p-2 rounded-lg transition-colors flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40 ${
                    icon === ic
                      ? "bg-lime-400/10 border border-lime-400/30"
                      : "bg-zinc-800 hover:bg-zinc-700 border border-transparent"
                  }`}
                >
                  <Icon name={ic} size={16} className={icon === ic ? "text-lime-400" : "text-zinc-400"} />
                </button>
              ))}
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-sm rounded-lg hover:bg-zinc-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40">
              Cancelar
            </button>
            <button type="submit"
              className="flex-1 px-4 py-2.5 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-sm font-semibold rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400/40">
              {editingGoal ? "Guardar cambios" : "Crear objetivo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
