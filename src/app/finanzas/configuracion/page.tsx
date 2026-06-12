"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { useAuth } from "@/contexts/AuthContext";
import { getUserSettings, updateCurrency, updateTheme, updateLanguage } from "@/features/finanzas/api/settings";
import type { Settings } from "@/features/finanzas/types";

export default function FinanzasConfiguracionPage() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<Settings>({
    id: "",
    user_id: "",
    currency: "EUR",
    budget_cycle: "monthly",
    language: "es",
    theme: "auto",
    auto_categorize: false,
    notification_email: true,
    notification_push: true,
    created_at: "",
    updated_at: ""
  });
  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    if (!user) return;
    setLoading(true);
    const userSettings = await getUserSettings(user.id);
    if (userSettings) {
      setSettings(userSettings);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      loadSettings();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    
    const updates = await Promise.all([
      updateCurrency(user.id, settings.currency as "EUR" | "USD" | "GBP" | "MXN"),
      updateTheme(user.id, settings.theme),
      updateLanguage(user.id, settings.language)
    ]);

    if (updates.every(u => u)) {
      alert("Cambios guardados correctamente");
    } else {
      alert("Error al guardar algunos cambios");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center p-12">
          <p className="text-slate-600 dark:text-slate-400">Cargando configuración...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Configuración</h1>
        <p className="text-slate-600 dark:text-slate-400">Personaliza tu experiencia financiera</p>
      </div>

      {/* Generales */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <Icon name={iconsMap.settings} size={20} className="text-slate-700 dark:text-slate-300" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Configuración General
            </h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Ajustes básicos de la aplicación
          </p>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Moneda
              </label>
              <select
                value={settings.currency}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="EUR">EUR (Euro)</option>
                <option value="USD">USD (Dólar)</option>
                <option value="GBP">GBP (Libra)</option>
                <option value="MXN">MXN (Peso Mexicano)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Idioma
              </label>
              <select
                value={settings.language}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    language: e.target.value as "es" | "en",
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="es">Español</option>
                <option value="en">English</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Ciclo de Presupuesto
              </label>
              <select
                value={settings.budget_cycle}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    budget_cycle: e.target.value as "monthly" | "weekly",
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="monthly">Mensual</option>
                <option value="weekly">Semanal</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Tema
              </label>
              <select
                value={settings.theme}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    theme: e.target.value as "light" | "dark" | "auto",
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="light">Claro</option>
                <option value="dark">Oscuro</option>
                <option value="auto">Automático</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Automatizaciones */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <Icon name={iconsMap.trendingUp} size={20} className="text-slate-700 dark:text-slate-300" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Automatizaciones</h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Comportamientos automáticos del sistema
          </p>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
            <div>
              <p className="font-medium text-slate-900 dark:text-white">Categorización automática</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Sugerir categorías basadas en el histórico
              </p>
            </div>
            <button
              onClick={() =>
                setSettings({
                  ...settings,
                  auto_categorize: !settings.auto_categorize,
                })
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.auto_categorize ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-600"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.auto_categorize ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
            <div>
              <p className="font-medium text-slate-900 dark:text-white">Notificaciones por email</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Recibir alertas de presupuestos y metas por correo
              </p>
            </div>
            <button
              onClick={() =>
                setSettings({
                  ...settings,
                  notification_email: !settings.notification_email,
                })
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.notification_email ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-600"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.notification_email ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Datos y Privacidad */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <Icon name={iconsMap.alertCircle} size={20} className="text-slate-700 dark:text-slate-300" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Datos y Privacidad</h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Gestiona tus datos personales</p>
        </div>
        <div className="p-6 space-y-4">
          <button className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <Icon name={iconsMap.download} size={18} className="text-slate-600 dark:text-slate-400" />
            Descargar mis datos
          </button>
          <button className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-red-300 dark:border-red-900 rounded-lg font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            <Icon name={iconsMap.trash} size={18} className="text-red-600 dark:text-red-400" />
            Eliminar todos los datos
          </button>
        </div>
      </div>

      {/* Información */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <Icon name={iconsMap.info} size={20} className="text-slate-700 dark:text-slate-300" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Acerca de</h2>
          </div>
        </div>
        <div className="p-6 space-y-3 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex justify-between">
            <span>Versión</span>
            <span className="font-medium text-slate-900 dark:text-white">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span>Última actualización</span>
            <span className="font-medium text-slate-900 dark:text-white">10 de noviembre, 2024</span>
          </div>
          <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
            <p className="text-xs">
              Finanzas es una aplicación para gestión de economía doméstica compartida.
            </p>
          </div>
        </div>
      </div>

      {/* Guardar */}
      <div className="flex gap-3">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          <Icon name={iconsMap.download} size={18} />
          Guardar Cambios
        </button>
        <button className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
          Cancelar
        </button>
      </div>
    </div>
  );
}
