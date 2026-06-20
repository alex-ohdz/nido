"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { cn } from "@/lib/utils";
import type { Person } from "../../types";

interface AddPersonModalProps {
  isOpen:        boolean;
  editingPerson: Person | undefined;
  onClose:       () => void;
  onSubmit:      (name: string, isDefault: boolean) => Promise<void>;
}

const inputClass =
  "w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 transition-colors";

const labelClass = "block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5";

export function AddPersonModal({ isOpen, editingPerson, onClose, onSubmit }: AddPersonModalProps) {
  const [name,      setName]      = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName(editingPerson?.name ?? "");
      setIsDefault(editingPerson?.is_default ?? false);
      setSaving(false);
    }
  }, [isOpen, editingPerson]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    try {
      await onSubmit(name.trim(), isDefault);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-sm mx-4">

        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              {editingPerson ? "Editar persona" : "Nueva persona"}
            </h2>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              {editingPerson ? "Modifica los datos de la persona" : "Añade un miembro al hogar"}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors">
            <Icon name={iconsMap.close} size={16} className="text-zinc-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className={labelClass}>Nombre</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
              className={inputClass}
              placeholder="p.ej. Alejandro, María…"
            />
          </div>

          <div
            onClick={() => setIsDefault(!isDefault)}
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors",
              isDefault
                ? "bg-lime-400/5 border-lime-400/20"
                : "bg-zinc-800/40 border-zinc-700/50 hover:border-zinc-600"
            )}
          >
            <div className={cn(
              "w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors",
              isDefault ? "bg-lime-400 border-lime-400" : "border-zinc-600"
            )}>
              {isDefault && <span className="w-2 h-2 bg-zinc-950 rounded-sm" />}
            </div>
            <div className="flex items-center gap-2">
              <Icon name={iconsMap.user} size={13} className={isDefault ? "text-lime-400" : "text-zinc-500"} />
              <span className={cn("text-xs font-medium", isDefault ? "text-lime-400" : "text-zinc-500")}>
                Persona predeterminada
              </span>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-sm rounded-lg hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!name.trim() || saving}
              className="flex-1 px-4 py-2.5 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-sm font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {saving ? "Guardando…" : editingPerson ? "Guardar cambios" : "Añadir persona"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
