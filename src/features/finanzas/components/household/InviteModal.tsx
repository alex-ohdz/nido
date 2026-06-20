"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import type { PendingInvitation } from "@/features/finanzas/hooks/useHouseholdPanel";

interface InviteModalProps {
  isOpen:   boolean;
  onClose:  () => void;
  onSubmit: (email: string, role: "owner" | "member") => Promise<PendingInvitation>;
}

export function InviteModal({ isOpen, onClose, onSubmit }: InviteModalProps) {
  const [email,     setEmail]     = useState("");
  const [role,      setRole]      = useState<"owner" | "member">("member");
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const [created,   setCreated]   = useState<PendingInvitation | null>(null);
  const [copied,    setCopied]    = useState(false);

  if (!isOpen) return null;

  const inviteLink = created
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/invite/${created.token}`
    : "";

  const handleClose = () => {
    setEmail(""); setRole("member"); setError(""); setCreated(null); setCopied(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true); setError("");
    try {
      const inv = await onSubmit(email.trim().toLowerCase(), role);
      setCreated(inv);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("duplicate") || msg.includes("unique")) {
        setError("Ya existe una invitación pendiente para ese correo.");
      } else {
        setError("No se pudo crear la invitación. Inténtalo de nuevo.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inputClass =
    "w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-md mx-4">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Invitar al hogar</h2>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              El enlace caduca en 7 días
            </p>
          </div>
          <button onClick={handleClose} className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors">
            <Icon name="lucide:x" size={14} className="text-zinc-400" />
          </button>
        </div>

        <div className="p-6">
          {!created ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="persona@ejemplo.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5">
                  Rol
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["member", "owner"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`px-4 py-2.5 rounded-lg text-xs font-medium border transition-colors text-left ${
                        role === r
                          ? "bg-lime-400/10 border-lime-400/40 text-lime-400"
                          : "bg-zinc-800/50 border-zinc-700/50 text-zinc-400 hover:border-zinc-600"
                      }`}
                    >
                      <span className="block font-semibold">{r === "owner" ? "Propietario" : "Miembro"}</span>
                      <span className="block text-[10px] mt-0.5 opacity-70">
                        {r === "owner" ? "Acceso total y gestión" : "Solo acceso a datos"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="text-xs text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading || !email.trim()}
                  className="flex-1 px-4 py-2.5 bg-lime-400 hover:bg-lime-300 disabled:opacity-40 text-zinc-950 text-xs font-semibold rounded-lg transition-colors"
                >
                  {loading ? "Creando…" : "Crear invitación"}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-lime-400/10 border border-lime-400/20 rounded-lg px-4 py-3">
                <Icon name="lucide:check-circle" size={16} className="text-lime-400 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-lime-400">Invitación creada</p>
                  <p className="text-[10px] text-lime-400/70 mt-0.5">
                    Comparte el enlace con {created.invited_email}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1.5">
                  Enlace de invitación
                </label>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={inviteLink}
                    className="flex-1 px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-xs text-zinc-400 font-mono select-all"
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                  />
                  <button
                    onClick={handleCopy}
                    className="shrink-0 px-3 py-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors"
                    title="Copiar enlace"
                  >
                    <Icon
                      name={copied ? "lucide:check" : "lucide:copy"}
                      size={14}
                      className={copied ? "text-lime-400" : "text-zinc-400"}
                    />
                  </button>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-full px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-lg transition-colors"
              >
                Listo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
