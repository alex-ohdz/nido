"use client";

import { useState, useEffect, useCallback } from "react";
import { Icon, ConfirmDialog, AlertDialog } from "@/components/ui";
import { iconsMap } from "@/lib";
import { useAuth } from "@/contexts/AuthContext";
import { useHousehold } from "@/contexts";
import { getUserSettings, updateUserSettings } from "@/features/finanzas/api/settings";
import {
  enrollTotp, confirmEnrollment, unenrollTotp, listFactors,
  type MfaFactor,
} from "@/features/auth/api/mfa";
import {
  listTrustedDevices, revokeTrustedDevice, revokeAllTrustedDevices,
} from "@/features/auth/api/trustedDevices";
import { MembersPanel, AddPersonModal } from "@/features/finanzas/components";
import { usePersons } from "@/features/finanzas/hooks/usePersons";
import { useModalRoute } from "@/lib/useModalRoute";
import type { Settings, Person } from "@/features/finanzas/types";

interface TrustedDevice {
  id: string;
  device_name: string | null;
  last_used_at: string;
  expires_at: string;
  created_at: string;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
}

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
  const { role } = useHousehold();

  // ── Household / persons state ───────────────────────────────────────────────
  const {
    loading: personsLoading, persons,
    editingPerson, openPersonModal, closePersonModal,
    handleAddPerson, handleEditPerson, handleDeletePerson, handleSetDefault,
    personConfirm, alertDialog: personAlert,
    confirmDeletePerson, closePersonConfirm, closeAlert: closePersonAlert,
  } = usePersons();
  const personRoute = useModalRoute("nueva-persona");

  const openPerson = useCallback((person?: Person) => {
    openPersonModal(person);
    personRoute.open(person ? { id: person.id } : undefined);
  }, [openPersonModal, personRoute]);

  const closePerson = useCallback(() => {
    closePersonModal();
    personRoute.close();
  }, [closePersonModal, personRoute]);

  const onPersonSubmit = useCallback(async (name: string, isDefault: boolean) => {
    await (editingPerson ? handleEditPerson(name, isDefault) : handleAddPerson(name, isDefault));
    closePerson();
  }, [editingPerson, handleEditPerson, handleAddPerson, closePerson]);

  // ── Security state ────────────────────────────────────────────────────────
  const [factors,       setFactors]       = useState<MfaFactor[]>([]);
  const [devices,       setDevices]       = useState<TrustedDevice[]>([]);
  const [enrollData,    setEnrollData]    = useState<{ factorId: string; qrCode: string; secret: string } | null>(null);
  const [mfaCode,       setMfaCode]       = useState("");
  const [secAction,     setSecAction]     = useState<string | null>(null);
  const [secMsg,        setSecMsg]        = useState<{ ok: boolean; text: string } | null>(null);

  const flashSec = (ok: boolean, text: string) => {
    setSecMsg({ ok, text });
    setTimeout(() => setSecMsg(null), 4000);
  };

  const loadSecurity = useCallback(async () => {
    if (!user) return;
    const [f, d] = await Promise.all([listFactors(), listTrustedDevices(user.id)]);
    setFactors(f);
    setDevices(d as TrustedDevice[]);
  }, [user]);

  // ── Settings state ────────────────────────────────────────────────────────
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

  useEffect(() => { loadSettings(); loadSecurity(); }, [loadSettings, loadSecurity]);

  const set = <K extends keyof Settings>(key: K, val: Settings[K]) =>
    setSettings((s) => ({ ...s, [key]: val }));

  // ── Security handlers ─────────────────────────────────────────────────────
  const handleEnroll = async () => {
    setSecAction("enroll");
    const d = await enrollTotp();
    setSecAction(null);
    if (!d) { flashSec(false, "No se pudo iniciar el registro de 2FA"); return; }
    setEnrollData(d); setMfaCode("");
  };

  const handleConfirmEnroll = async () => {
    if (!enrollData) return;
    setSecAction("confirm");
    const ok = await confirmEnrollment(enrollData.factorId, mfaCode);
    setSecAction(null);
    if (ok) { setEnrollData(null); flashSec(true, "2FA activado correctamente"); await loadSecurity(); }
    else { flashSec(false, "Código incorrecto. Inténtalo de nuevo."); setMfaCode(""); }
  };

  const handleUnenroll = async (factorId: string) => {
    setSecAction(`off-${factorId}`);
    const ok = await unenrollTotp(factorId);
    setSecAction(null);
    if (ok) { flashSec(true, "2FA desactivado"); await loadSecurity(); }
    else flashSec(false, "No se pudo desactivar el 2FA");
  };

  const handleRevokeDevice = async (id: string) => {
    setSecAction(`dev-${id}`);
    await revokeTrustedDevice(id);
    setSecAction(null);
    await loadSecurity();
  };

  const handleRevokeAll = async () => {
    if (!user) return;
    setSecAction("all");
    await revokeAllTrustedDevices(user.id);
    setSecAction(null);
    await loadSecurity();
    flashSec(true, "Todos los dispositivos revocados");
  };

  const verifiedFactor = factors.find(f => f.status === "verified");
  const hasMfa = !!verifiedFactor;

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

      {/* Hogar: personas */}
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800/60 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-zinc-100">Personas del hogar</p>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              {persons.length > 0 ? `${persons.length} miembro${persons.length !== 1 ? "s" : ""}` : "Sin miembros"}
            </p>
          </div>
          <button
            onClick={() => openPerson()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-lg transition-colors"
          >
            <Icon name={iconsMap.add} size={12} />
            Añadir
          </button>
        </div>

        {personsLoading ? (
          <div className="space-y-px p-1">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-12 bg-zinc-800/30 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : persons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-2">
            <p className="text-xs text-zinc-500">Sin personas todavía.</p>
            <button onClick={() => openPerson()} className="text-xs text-lime-400 hover:text-lime-300 transition-colors">
              Añadir primera persona →
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-800/40">
            {persons.map((person) => (
              <li key={person.id} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-800/20 transition-colors">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                  person.is_default ? "bg-lime-400/15 text-lime-400" : "bg-zinc-800 text-zinc-400"
                }`}>
                  {person.name[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-zinc-200 truncate">{person.name}</p>
                  {person.is_default && (
                    <p className="text-[10px] text-lime-400/70 mt-0.5 leading-none">predeterminado</p>
                  )}
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  {!person.is_default && (
                    <button
                      onClick={() => handleSetDefault(person.id)}
                      className="p-1.5 hover:bg-lime-400/10 rounded-lg transition-colors"
                      title="Marcar como predeterminado"
                    >
                      <Icon name="lucide:star" size={13} className="text-zinc-600 hover:text-lime-400" />
                    </button>
                  )}
                  <button
                    onClick={() => openPerson(person)}
                    className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
                  >
                    <Icon name={iconsMap.edit} size={13} className="text-zinc-500 hover:text-zinc-300" />
                  </button>
                  <button
                    onClick={() => handleDeletePerson(person.id)}
                    className="p-1.5 hover:bg-red-400/10 rounded-lg transition-colors"
                  >
                    <Icon name={iconsMap.delete} size={13} className="text-zinc-500 hover:text-red-400" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Hogar: miembros con acceso — solo owner */}
      {role === "owner" && <MembersPanel />}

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

      {/* ── Seguridad ──────────────────────────────────────────────────────── */}
      {secMsg && (
        <div className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium border ${
          secMsg.ok
            ? "bg-lime-400/10 border-lime-400/20 text-lime-400"
            : "bg-red-400/10 border-red-400/20 text-red-400"
        }`}>
          <Icon name={secMsg.ok ? "lucide:check-circle" : "lucide:alert-circle"} size={13} />
          {secMsg.text}
        </div>
      )}

      {/* 2FA */}
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${hasMfa ? "bg-lime-400/10" : "bg-zinc-800"}`}>
              <Icon name="lucide:shield" size={15} className={hasMfa ? "text-lime-400" : "text-zinc-500"} />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-100">Verificación en dos pasos</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                {hasMfa ? "Activo — cuenta protegida con TOTP" : "Inactivo — recomendamos activarlo"}
              </p>
            </div>
          </div>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
            hasMfa ? "text-lime-400 bg-lime-400/10 border-lime-400/20" : "text-zinc-500 bg-zinc-800 border-zinc-700"
          }`}>
            {hasMfa ? "Activo" : "Inactivo"}
          </span>
        </div>

        <div className="px-5 py-4 space-y-4">
          {!hasMfa && !enrollData && (
            <div className="space-y-3">
              <p className="text-xs text-zinc-400">
                Necesitas una app como <span className="text-zinc-200">Google Authenticator</span>,{" "}
                <span className="text-zinc-200">Authy</span> o <span className="text-zinc-200">1Password</span>.
              </p>
              <button
                onClick={handleEnroll}
                disabled={secAction === "enroll"}
                className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-zinc-950 text-xs font-semibold rounded-lg transition-colors"
              >
                {secAction === "enroll" ? <MiniSpinner dark /> : <Icon name="lucide:shield-plus" size={13} />}
                Activar 2FA
              </button>
            </div>
          )}

          {enrollData && (
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="bg-white p-2 rounded-lg shrink-0">
                  <img src={enrollData.qrCode} alt="QR 2FA" className="w-28 h-28" />
                </div>
                <div className="space-y-1.5 min-w-0 text-xs text-zinc-400">
                  <p><span className="text-zinc-200 font-medium">1.</span> Escanea el QR con tu app</p>
                  <p><span className="text-zinc-200 font-medium">2.</span> O usa la clave manual:</p>
                  <code className="block text-[10px] text-lime-400 bg-zinc-800 px-2.5 py-1.5 rounded-lg font-mono break-all">
                    {enrollData.secret}
                  </code>
                  <p><span className="text-zinc-200 font-medium">3.</span> Introduce el código:</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text" inputMode="numeric" pattern="\d{6}" maxLength={6}
                  value={mfaCode} onChange={e => setMfaCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000" autoFocus
                  className="w-32 px-3 py-2 bg-zinc-800 border border-zinc-700/60 rounded-lg text-base font-mono text-center tracking-widest text-zinc-100 placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-lime-400/60 transition-all"
                />
                <button
                  onClick={handleConfirmEnroll}
                  disabled={mfaCode.length !== 6 || secAction === "confirm"}
                  className="flex items-center gap-1.5 px-3 py-2 bg-lime-400 hover:bg-lime-300 disabled:opacity-40 text-zinc-950 text-xs font-semibold rounded-lg transition-colors"
                >
                  {secAction === "confirm" ? <MiniSpinner dark /> : <Icon name="lucide:check" size={13} />}
                  Confirmar
                </button>
                <button onClick={() => setEnrollData(null)} className="text-xs text-zinc-600 hover:text-zinc-400 px-2 py-2">
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {hasMfa && verifiedFactor && (
            <div className="flex items-center justify-between p-3 bg-zinc-800/60 rounded-lg">
              <div className="flex items-center gap-2.5">
                <Icon name="lucide:smartphone" size={15} className="text-lime-400" />
                <div>
                  <p className="text-xs font-medium text-zinc-200">App de autenticación TOTP</p>
                  <p className="text-[10px] text-zinc-600">Activo desde {fmtDate(verifiedFactor.created_at)}</p>
                </div>
              </div>
              <button
                onClick={() => handleUnenroll(verifiedFactor.id)}
                disabled={!!secAction}
                className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] text-red-400 hover:bg-red-400/10 border border-red-400/20 rounded-lg transition-colors"
              >
                {secAction === `off-${verifiedFactor.id}` ? <MiniSpinner /> : <Icon name="lucide:trash-2" size={12} />}
                Desactivar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Trusted Devices */}
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-zinc-800">
              <Icon name="lucide:monitor-smartphone" size={15} className="text-zinc-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-100">Dispositivos de confianza</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Omiten el 2FA durante 30 días</p>
            </div>
          </div>
          {devices.length > 1 && (
            <button
              onClick={handleRevokeAll}
              disabled={secAction === "all"}
              className="text-[11px] text-red-400 hover:text-red-300 transition-colors"
            >
              {secAction === "all" ? "Revocando…" : "Revocar todos"}
            </button>
          )}
        </div>
        <div className="px-5 py-3">
          {devices.length === 0 ? (
            <p className="text-xs text-zinc-600 py-2">
              Ninguno todavía. Marca &quot;Confiar en este dispositivo&quot; al iniciar sesión con 2FA.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-800/40">
              {devices.map(dev => (
                <li key={dev.id} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Icon name="lucide:laptop" size={14} className="text-zinc-500 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-zinc-300">{dev.device_name ?? "Dispositivo desconocido"}</p>
                      <p className="text-[10px] text-zinc-600">
                        Último uso {fmtDate(dev.last_used_at)} · Expira {fmtDate(dev.expires_at)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRevokeDevice(dev.id)}
                    disabled={secAction === `dev-${dev.id}`}
                    className="p-1.5 text-zinc-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                    title="Revocar"
                  >
                    {secAction === `dev-${dev.id}` ? <MiniSpinner /> : <Icon name="lucide:x" size={12} />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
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

      <AddPersonModal
        isOpen={personRoute.isOpen}
        editingPerson={editingPerson}
        onClose={closePerson}
        onSubmit={onPersonSubmit}
      />
      <ConfirmDialog
        isOpen={personConfirm.isOpen}
        onClose={closePersonConfirm}
        onConfirm={confirmDeletePerson}
        title="Eliminar persona"
        message={`¿Eliminar a "${personConfirm.personName}"?\n\nSus transacciones quedarán sin asignar. Esta acción es irreversible.`}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        type="danger"
      />
      <AlertDialog
        isOpen={personAlert.isOpen}
        onClose={closePersonAlert}
        title={personAlert.title}
        message={personAlert.message}
        type={personAlert.type}
      />

    </div>
  );
}

function MiniSpinner({ dark }: { dark?: boolean }) {
  return (
    <div className={`w-3 h-3 border-2 rounded-full animate-spin shrink-0 ${
      dark ? "border-zinc-950/30 border-t-zinc-950" : "border-zinc-700 border-t-zinc-400"
    }`} />
  );
}
