"use client";

import { useState, useEffect, useCallback } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { useAuth } from "@/contexts/AuthContext";
import { getUserSettings, updateUserSettings } from "@/features/finanzas/api/settings";
import type { Settings } from "@/features/finanzas/types";

const labelClass = "block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5";
const selectClass =
  "w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 focus:outline-none focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 transition-colors";

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
        on ? "bg-lime-400" : "bg-zinc-700"
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
          on ? "translate-x-4.5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

function SegmentedControl<T extends string>({
  value, options, onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex gap-0.5 p-0.5 bg-zinc-800/50 rounded-lg">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            value === o.value ? "bg-zinc-700 text-zinc-100" : "text-zinc-600 hover:text-zinc-400"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function FinanzasConfiguracionPage() {
  const { user } = useAuth();

  const [settings, setSettings] = useState<Settings>({
    id: "", user_id: "", currency: "EUR", budget_cycle: "monthly",
    language: "es", theme: "auto", auto_categorize: false,
    notification_email: true, notification_push: true,
    created_at: "", updated_at: "",
  });
  const [saving,    setSaving]   = useState(false);
  const [fetching,  setFetching] = useState(true);
  const [saved,     setSaved]    = useState(false);

  const loadSettings = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    try { const d = await getUserSettings(user.id); if (d) setSettings(d); } catch { /* keep defaults */ }
    setFetching(false);
  }, [user]);

  useEffect(() => { loadSettings(); }, [loadSettings]);

  const set = <K extends keyof Settings>(key: K, val: Settings[K]) =>
    setSettings((s) => ({ ...s, [key]: val }));

  const handleSave = async () => {
    if (!user || saving) return;
    setSaving(true);
    try {
      await updateUserSettings(user.id, {
        currency: settings.currency, language: settings.language,
        budget_cycle: settings.budget_cycle, theme: settings.theme,
        auto_categorize: settings.auto_categorize,
        notification_email: settings.notification_email,
        notification_push: settings.notification_push,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch { /* silent */ }
    setSaving(false);
  };

  if (fetching) {
    return (
      <div className="space-y-4 max-w-xl mx-auto">
        <div className="h-8 w-40 bg-zinc-800 rounded animate-pulse" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-zinc-900 border border-zinc-800/60 rounded-xl h-36 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-xl mx-auto">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Configuración</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
        >
          <Icon name={saved ? iconsMap.checkCircle : iconsMap.download} size={13} />
          {saved ? "Guardado" : saving ? "Guardando…" : "Guardar"}
        </button>
      </div>

      {/* Cuenta */}
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl px-5 py-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-lime-400/10 border border-lime-400/20 flex items-center justify-center shrink-0">
          <Icon name={iconsMap.user} size={14} className="text-lime-400" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-zinc-200 truncate">{user?.email ?? "—"}</p>
          <p className="text-[10px] text-zinc-600">Cuenta activa</p>
        </div>
      </div>

      {/* General */}
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl px-5 py-4 space-y-4">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500">General</p>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Moneda</label>
            <select value={settings.currency} onChange={(e) => set("currency", e.target.value)} className={selectClass}>
              <option value="EUR">EUR — Euro</option>
              <option value="USD">USD — Dólar</option>
              <option value="GBP">GBP — Libra</option>
              <option value="MXN">MXN — Peso</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Idioma</label>
            <select value={settings.language} onChange={(e) => set("language", e.target.value as "es" | "en")} className={selectClass}>
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Tema</label>
            <SegmentedControl
              value={settings.theme as "auto" | "light" | "dark"}
              options={[{ value: "auto", label: "Auto" }, { value: "light", label: "Claro" }, { value: "dark", label: "Oscuro" }]}
              onChange={(v) => set("theme", v)}
            />
          </div>
          <div>
            <label className={labelClass}>Ciclo</label>
            <SegmentedControl
              value={settings.budget_cycle as "monthly" | "weekly" | "biweekly"}
              options={[{ value: "monthly", label: "Mensual" }, { value: "weekly", label: "Semanal" }, { value: "biweekly", label: "Quincenal" }]}
              onChange={(v) => set("budget_cycle", v)}
            />
          </div>
        </div>
      </div>

      {/* Automatizaciones */}
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl px-5 py-4 space-y-1">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-3">Automatizaciones</p>
        {[
          { key: "auto_categorize",    label: "Categorización automática" },
          { key: "notification_email", label: "Notificaciones por email"  },
          { key: "notification_push",  label: "Notificaciones push"       },
        ].map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between py-2.5 border-b border-zinc-800/40 last:border-0">
            <p className="text-sm text-zinc-300">{label}</p>
            <Toggle
              on={settings[key as keyof Settings] as boolean}
              onToggle={() => set(key as keyof Settings, !settings[key as keyof Settings] as Settings[keyof Settings])}
            />
          </div>
        ))}
      </div>

      {/* Datos */}
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl px-5 py-4 space-y-3">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500">Datos</p>
        <div className="grid grid-cols-2 gap-2">
          <button className="flex items-center justify-center gap-2 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-xs font-medium rounded-lg hover:bg-zinc-800 hover:text-zinc-200 transition-colors">
            <Icon name={iconsMap.download} size={13} />
            Exportar datos
          </button>
          <button className="flex items-center justify-center gap-2 px-4 py-2.5 border border-red-400/20 text-red-400/70 text-xs font-medium rounded-lg hover:bg-red-400/5 hover:text-red-400 transition-colors">
            <Icon name={iconsMap.trash} size={13} />
            Eliminar datos
          </button>
        </div>
      </div>

      {/* Footer */}
      <p className="text-center text-[10px] text-zinc-700 pb-2">
        nido v1.0.0 · Junio 2026
      </p>

    </div>
  );
}
