"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts";
import { Icon } from "@/components/ui";
import { useModalRoute } from "@/lib/useModalRoute";
import { isAppAdmin } from "@/lib/isAppAdmin";
import type { HouseholdRow } from "@/app/api/admin/households/route";

function genPassword(len = 14): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function AdminPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const isAdmin = isAppAdmin(user?.email);

  const householdRoute = useModalRoute("hogar");

  const [households,   setHouseholds]   = useState<HouseholdRow[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [showSuccess,  setShowSuccess]  = useState(false);
  const [lastCreated,  setLastCreated]  = useState<{ household: string; email: string; password: string } | null>(null);
  const [copied,       setCopied]       = useState(false);

  // Form state
  const [householdName,    setHouseholdName]    = useState("");
  const [ownerName,        setOwnerName]        = useState("");
  const [ownerEmail,       setOwnerEmail]       = useState("");
  const [ownerPassword,    setOwnerPassword]    = useState("");
  const [showPass,         setShowPass]         = useState(false);
  const [submitting,       setSubmitting]       = useState(false);
  const [formError,        setFormError]        = useState("");

  const fetchHouseholds = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch("/api/admin/households");
      const data = await res.json() as HouseholdRow[];
      setHouseholds(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAdmin) void fetchHouseholds();
  }, [isAdmin, authLoading, fetchHouseholds]);

  useEffect(() => {
    if (!authLoading && !isAdmin) router.replace("/finanzas/dashboard");
  }, [authLoading, isAdmin, router]);

  const openModal = () => {
    setHouseholdName(""); setOwnerName(""); setOwnerEmail("");
    setOwnerPassword(genPassword()); setFormError(""); setShowPass(true);
    setShowSuccess(false);
    householdRoute.open();
  };

  const handleCreate = async () => {
    if (!householdName.trim() || !ownerName.trim() || !ownerEmail.trim() || ownerPassword.length < 8) {
      setFormError("Completa todos los campos. Contraseña mínimo 8 caracteres.");
      return;
    }
    setFormError(""); setSubmitting(true);
    try {
      const res = await fetch("/api/admin/create-household", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          householdName: householdName.trim(),
          ownerEmail: ownerEmail.trim(),
          ownerPassword,
          ownerDisplayName: ownerName.trim(),
        }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) { setFormError(data.error ?? "Error desconocido"); return; }
      setLastCreated({ household: householdName.trim(), email: ownerEmail.trim(), password: ownerPassword });
      setShowSuccess(true);
      void fetchHouseholds();
    } finally {
      setSubmitting(false);
    }
  };

  const copyCredentials = () => {
    if (!lastCreated) return;
    void navigator.clipboard.writeText(`Hogar: ${lastCreated.household}\nEmail: ${lastCreated.email}\nContraseña: ${lastCreated.password}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (authLoading || !isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-zinc-700 border-t-lime-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 p-6">
      <div className="w-full max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-zinc-100">Panel de administración</h1>
            <p className="text-xs text-zinc-500 mt-0.5">Gestión de hogares · {user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/finanzas/dashboard")}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              ← Volver al app
            </button>
            <button
              onClick={openModal}
              className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-sm font-semibold rounded-xl transition-colors"
            >
              <Icon name="lucide:plus" size={15} />
              Crear hogar
            </button>
          </div>
        </div>

        {/* Household list */}
        <div className="bg-zinc-900 border border-zinc-800/60 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center gap-3 p-8">
              <div className="w-4 h-4 border-2 border-zinc-700 border-t-lime-400 rounded-full animate-spin" />
              <span className="text-sm text-zinc-500">Cargando hogares…</span>
            </div>
          ) : households.length === 0 ? (
            <div className="flex flex-col items-center py-16 gap-3 text-center">
              <Icon name="mdi:home-group" size={32} className="text-zinc-700" />
              <p className="text-sm text-zinc-500">Sin hogares registrados</p>
              <button
                onClick={openModal}
                className="text-xs text-lime-400 hover:text-lime-300 transition-colors"
              >
                Crear el primero →
              </button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800/60">
                  <th className="text-left text-[10px] font-semibold tracking-widest uppercase text-zinc-500 px-5 py-3">Hogar</th>
                  <th className="text-left text-[10px] font-semibold tracking-widest uppercase text-zinc-500 px-5 py-3">Propietario</th>
                  <th className="text-right text-[10px] font-semibold tracking-widest uppercase text-zinc-500 px-5 py-3">Miembros</th>
                  <th className="text-right text-[10px] font-semibold tracking-widest uppercase text-zinc-500 px-5 py-3">Creado</th>
                </tr>
              </thead>
              <tbody>
                {households.map((h) => (
                  <tr key={h.id} className="border-b border-zinc-800/40 last:border-0 hover:bg-zinc-800/20 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-lime-400/10 flex items-center justify-center shrink-0">
                          <Icon name="mdi:home" size={16} className="text-lime-400" />
                        </div>
                        <span className="font-medium text-zinc-200">{h.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {h.owner ? (
                        <div>
                          <p className="text-zinc-300 text-xs font-medium">{h.owner.displayName || "—"}</p>
                          <p className="text-zinc-500 text-[11px]">{h.owner.email}</p>
                        </div>
                      ) : (
                        <span className="text-zinc-600 text-xs">Sin propietario</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="inline-flex items-center justify-center w-6 h-6 bg-zinc-800 rounded-full text-xs font-semibold text-zinc-300">
                        {h.memberCount}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-[11px] text-zinc-500">
                      {new Date(h.created_at).toLocaleDateString("es", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Modal overlay ── */}
      {householdRoute.isOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => !showSuccess || !submitting ? householdRoute.close() : undefined}>
          <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800/60 rounded-2xl shadow-2xl" onClick={e => e.stopPropagation()}>

            {!showSuccess && (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-sm font-semibold text-zinc-200">Nuevo hogar</h2>
                  <button onClick={householdRoute.close} className="text-zinc-600 hover:text-zinc-400">
                    <Icon name="lucide:x" size={16} />
                  </button>
                </div>

                <div className="space-y-3">
                  <Field label="Nombre del hogar">
                    <input value={householdName} onChange={e => setHouseholdName(e.target.value)} placeholder="Ej: Familia Rodríguez" className={inputCls} />
                  </Field>
                  <Field label="Nombre del gestor">
                    <input value={ownerName} onChange={e => setOwnerName(e.target.value)} placeholder="Nombre completo" className={inputCls} />
                  </Field>
                  <Field label="Email del gestor">
                    <input type="email" value={ownerEmail} onChange={e => setOwnerEmail(e.target.value)} placeholder="gestor@email.com" className={inputCls} />
                  </Field>
                  <Field label="Contraseña">
                    <div className="relative">
                      <input type={showPass ? "text" : "password"} value={ownerPassword} onChange={e => setOwnerPassword(e.target.value)} className={`${inputCls} pr-20 font-mono`} />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                        <button type="button" onClick={() => setOwnerPassword(genPassword())} title="Generar contraseña" className="p-1.5 text-zinc-600 hover:text-zinc-300 transition-colors">
                          <Icon name="lucide:refresh-cw" size={13} />
                        </button>
                        <button type="button" onClick={() => setShowPass(p => !p)} title={showPass ? "Ocultar" : "Mostrar"} className="p-1.5 text-zinc-600 hover:text-zinc-400 transition-colors">
                          <Icon name={showPass ? "lucide:eye-off" : "lucide:eye"} size={13} />
                        </button>
                      </div>
                    </div>
                  </Field>
                </div>

                {formError && (
                  <div className="flex items-center gap-2 p-2.5 bg-red-400/10 border border-red-400/20 rounded-lg">
                    <Icon name="lucide:alert-circle" size={13} className="text-red-400 shrink-0" />
                    <p className="text-xs text-red-400">{formError}</p>
                  </div>
                )}

                <button
                  onClick={handleCreate}
                  disabled={submitting}
                  className="w-full py-2.5 bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-zinc-950 text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {submitting ? <Spinner /> : <><Icon name="lucide:plus" size={14} /> Crear hogar</>}
                </button>
              </div>
            )}

            {showSuccess && lastCreated && (
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-lime-400/10 flex items-center justify-center shrink-0">
                    <Icon name="lucide:check" size={18} className="text-lime-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-200">Hogar creado</p>
                    <p className="text-xs text-zinc-500">{lastCreated.household}</p>
                  </div>
                </div>

                <div className="bg-zinc-800/60 border border-zinc-700/40 rounded-xl p-4 space-y-2 font-mono text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500">Email</span>
                    <span className="text-zinc-200">{lastCreated.email}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500">Contraseña</span>
                    <span className="text-zinc-200">{lastCreated.password}</span>
                  </div>
                </div>

                <p className="text-[11px] text-zinc-500 text-center">
                  Guarda estas credenciales. No se mostrarán de nuevo.
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={copyCredentials}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-300 text-xs font-medium rounded-lg transition-colors"
                  >
                    <Icon name={copied ? "lucide:check" : "lucide:copy"} size={13} className={copied ? "text-lime-400" : ""} />
                    {copied ? "Copiado" : "Copiar credenciales"}
                  </button>
                  <button onClick={householdRoute.close} className="flex-1 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors">
                    Listo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const inputCls = "w-full px-3 py-2 bg-zinc-800 border border-zinc-700/60 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-lime-400/60 focus:border-lime-400/40 transition-all";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1">{label}</label>
      {children}
    </div>
  );
}

function Spinner() {
  return <div className="w-4 h-4 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />;
}
