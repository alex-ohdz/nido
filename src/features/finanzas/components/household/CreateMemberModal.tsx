"use client";

import { useState, useCallback } from "react";
import { Icon } from "@/components/ui";

export interface CreateMemberResult {
  email:       string;
  displayName: string;
  password:    string;
  role:        "owner" | "member";
}

interface Props {
  householdId: string;
  onClose:     () => void;
  onCreated:   (result: CreateMemberResult) => void;
}

function genPassword(len = 14): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

type Phase = "form" | "success";

export function CreateMemberModal({ householdId, onClose, onCreated }: Props) {
  const [phase,        setPhase]        = useState<Phase>("form");
  const [displayName,  setDisplayName]  = useState("");
  const [email,        setEmail]        = useState("");
  const [password,     setPassword]     = useState(genPassword);
  const [role,         setRole]         = useState<"owner" | "member">("member");
  const [showPass,     setShowPass]     = useState(true);
  const [submitting,   setSubmitting]   = useState(false);
  const [error,        setError]        = useState("");
  const [result,       setResult]       = useState<CreateMemberResult | null>(null);
  const [copiedPass,   setCopiedPass]   = useState(false);
  const [copiedAll,    setCopiedAll]    = useState(false);

  const copyPassword = useCallback(() => {
    void navigator.clipboard.writeText(password);
    setCopiedPass(true);
    setTimeout(() => setCopiedPass(false), 2000);
  }, [password]);

  const handleSubmit = async () => {
    if (!displayName.trim() || !email.trim() || password.length < 8) {
      setError("Completa todos los campos. Contraseña mínimo 8 caracteres.");
      return;
    }
    setError(""); setSubmitting(true);
    try {
      const res = await fetch("/api/household/create-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ householdId, email: email.trim(), password, displayName: displayName.trim(), role }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) { setError(data.error ?? "Error desconocido"); return; }
      const r: CreateMemberResult = { email: email.trim(), displayName: displayName.trim(), password, role };
      setResult(r);
      setPhase("success");
      onCreated(r);
    } finally {
      setSubmitting(false);
    }
  };

  const copyAll = () => {
    if (!result) return;
    void navigator.clipboard.writeText(`Email: ${result.email}\nContraseña: ${result.password}`);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800/60 rounded-2xl shadow-2xl" onClick={e => e.stopPropagation()}>

        {phase === "form" && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-200">Crear cuenta de miembro</h2>
              <button onClick={onClose} className="text-zinc-600 hover:text-zinc-400">
                <Icon name="lucide:x" size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <Field label="Nombre completo">
                <input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Nombre del miembro" autoFocus className={inputCls} />
              </Field>

              <Field label="Email">
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="miembro@email.com" className={inputCls} />
              </Field>

              <Field label="Contraseña">
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className={`${inputCls} pr-24 font-mono`}
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                    <button type="button" onClick={copyPassword} title="Copiar contraseña" className="p-1.5 text-zinc-600 hover:text-zinc-300 transition-colors">
                      <Icon name={copiedPass ? "lucide:check" : "lucide:copy"} size={13} className={copiedPass ? "text-lime-400" : ""} />
                    </button>
                    <button type="button" onClick={() => setPassword(genPassword())} title="Generar contraseña" className="p-1.5 text-zinc-600 hover:text-zinc-300 transition-colors">
                      <Icon name="lucide:refresh-cw" size={13} />
                    </button>
                    <button type="button" onClick={() => setShowPass(p => !p)} title={showPass ? "Ocultar" : "Mostrar"} className="p-1.5 text-zinc-600 hover:text-zinc-400 transition-colors">
                      <Icon name={showPass ? "lucide:eye-off" : "lucide:eye"} size={13} />
                    </button>
                  </div>
                </div>
              </Field>

              <Field label="Rol">
                <div className="grid grid-cols-2 gap-2">
                  {(["member", "owner"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                        role === r
                          ? "bg-lime-400/10 border-lime-400/40 text-lime-400"
                          : "bg-zinc-800/50 border-zinc-700/40 text-zinc-400 hover:border-zinc-600"
                      }`}
                    >
                      <Icon name={r === "owner" ? "lucide:shield" : "lucide:user"} size={13} />
                      {r === "owner" ? "Propietario" : "Miembro"}
                    </button>
                  ))}
                </div>
              </Field>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-2.5 bg-red-400/10 border border-red-400/20 rounded-lg">
                <Icon name="lucide:alert-circle" size={13} className="text-red-400 shrink-0" />
                <p className="text-xs text-red-400">{error}</p>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button onClick={onClose} className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-300 text-xs font-medium rounded-lg transition-colors">
                Cancelar
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 py-2 bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-zinc-950 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {submitting ? <Spinner /> : "Crear cuenta"}
              </button>
            </div>
          </div>
        )}

        {phase === "success" && result && (
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-lime-400/10 flex items-center justify-center shrink-0">
                <Icon name="lucide:check" size={18} className="text-lime-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-200">Cuenta creada</p>
                <p className="text-xs text-zinc-500">{result.displayName} · {result.role === "owner" ? "Propietario" : "Miembro"}</p>
              </div>
            </div>

            <div className="bg-zinc-800/60 border border-zinc-700/40 rounded-xl p-4 space-y-2.5">
              <CredRow label="Email"       value={result.email}    />
              <CredRow label="Contraseña"  value={result.password} mono />
            </div>

            <p className="text-[11px] text-amber-300/70 text-center leading-relaxed">
              Guarda estas credenciales. No se volverán a mostrar.
            </p>

            <div className="flex gap-2">
              <button onClick={copyAll} className="flex-1 flex items-center justify-center gap-2 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-300 text-xs font-medium rounded-lg transition-colors">
                <Icon name={copiedAll ? "lucide:check" : "lucide:copy"} size={13} className={copiedAll ? "text-lime-400" : ""} />
                {copiedAll ? "Copiado" : "Copiar"}
              </button>
              <button onClick={onClose} className="flex-1 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors">
                Listo
              </button>
            </div>
          </div>
        )}
      </div>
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

function CredRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between items-center gap-4">
      <span className="text-[11px] text-zinc-500 shrink-0">{label}</span>
      <span className={`text-xs text-zinc-200 truncate text-right ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  );
}

function Spinner() {
  return <div className="w-3.5 h-3.5 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />;
}
