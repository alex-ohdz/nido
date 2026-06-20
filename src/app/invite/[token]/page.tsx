/*
 * TODO(smtp): Esta página gestiona el flujo de aceptación de invitaciones por enlace.
 *
 * Está DESACTIVADA porque requiere un proveedor de correo (SMTP) para funcionar:
 *   - El propietario crea una invitación → Supabase necesita SMTP para enviar el correo
 *     con el enlace /invite/[token] al destinatario.
 *   - Sin SMTP el token se genera pero el correo nunca llega.
 *
 * Para reactivar cuando haya SMTP:
 *   1. Configurar SMTP en Supabase (Auth > SMTP Settings) o integrar Resend / SendGrid.
 *   2. Descomentar el botón "Invitar" en MembersPanel.tsx (buscar TODO(smtp)).
 *   3. Descomentar las queries y handlers de invitaciones en useHouseholdPanel.ts.
 *   4. Descomentar el import de InviteModal en MembersPanel.tsx.
 *   5. Restaurar el export default InvitePage completo que está comentado al final de este archivo.
 */

"use client";

import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui";

export default function InvitePage() {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center space-y-5">
        <span className="text-2xl font-bold text-lime-400 tracking-tight">nido</span>
        <div className="bg-zinc-900 border border-zinc-800/60 rounded-2xl p-8 space-y-4">
          <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mx-auto">
            <Icon name="lucide:mail-x" size={20} className="text-zinc-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-200">Invitaciones no disponibles</p>
            <p className="text-xs text-zinc-500 mt-2 leading-relaxed max-w-xs mx-auto">
              El sistema de invitaciones por correo está desactivado.
              Contacta al administrador para que cree tu cuenta directamente.
            </p>
          </div>
          <button
            onClick={() => router.push("/login")}
            className="w-full px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-300 text-xs font-medium rounded-xl transition-colors"
          >
            Ir al inicio de sesión
          </button>
        </div>
      </div>
    </div>
  );
}

/*
 * ── CÓDIGO ORIGINAL — reactivar cuando haya SMTP ─────────────────────────────
 *
 * "use client";
 *
 * import { useEffect, useState, useCallback } from "react";
 * import { useParams, useRouter } from "next/navigation";
 * import { useAuth } from "@/contexts/AuthContext";
 * import { useQueryClient } from "@tanstack/react-query";
 * import {
 *   getInvitationByToken,
 *   acceptInvitation,
 *   type InvitationPreview,
 * } from "@/features/finanzas/api/household";
 * import { Icon } from "@/components/ui";
 *
 * type PageState = "loading" | "invalid" | "unauthenticated" | "ready" | "processing" | "success" | "error";
 * const ROLE_ES: Record<string, string> = { owner: "Propietario", member: "Miembro" };
 *
 * async function downloadCurrentData() {
 *   const res = await fetch("/api/export-household");
 *   if (!res.ok) throw new Error(`Export failed: ${res.status}`);
 *   const blob = await res.blob();
 *   const a = document.createElement("a");
 *   a.href = URL.createObjectURL(blob);
 *   a.download = `nido-export-${new Date().toISOString().slice(0, 10)}.zip`;
 *   a.click();
 *   URL.revokeObjectURL(a.href);
 * }
 *
 * export default function InvitePage() {
 *   const { token } = useParams<{ token: string }>();
 *   const router = useRouter();
 *   const { user, isAuthenticated, isLoading: authLoading } = useAuth();
 *   const queryClient = useQueryClient();
 *
 *   const [state, setState] = useState<PageState>("loading");
 *   const [invitation, setInvitation] = useState<InvitationPreview | null>(null);
 *   const [error, setError] = useState("");
 *   const [exporting, setExporting] = useState(false);
 *
 *   useEffect(() => {
 *     if (authLoading) return;
 *     if (!token) { setState("invalid"); return; }
 *     getInvitationByToken(token)
 *       .then((inv) => {
 *         if (!inv) { setState("invalid"); return; }
 *         setInvitation(inv);
 *         setState(isAuthenticated ? "ready" : "unauthenticated");
 *       })
 *       .catch(() => setState("invalid"));
 *   }, [token, isAuthenticated, authLoading]);
 *
 *   const handleAccept = useCallback(async (migrateData: boolean) => {
 *     if (!token) return;
 *     setState("processing");
 *     try {
 *       await acceptInvitation(token, migrateData);
 *       void queryClient.invalidateQueries({ queryKey: ["household", user?.id ?? ""] });
 *       setState("success");
 *       setTimeout(() => router.push("/finanzas/dashboard"), 1800);
 *     } catch (err: unknown) {
 *       const msg = err instanceof Error ? err.message : "Error desconocido";
 *       setError(msg.includes("Already") ? "Ya eres miembro de este hogar." : msg);
 *       setState("error");
 *     }
 *   }, [token, queryClient, user?.id, router]);
 *
 *   const handleExport = useCallback(async () => {
 *     setExporting(true);
 *     try { await downloadCurrentData(); }
 *     finally { setExporting(false); }
 *   }, []);
 *
 *   // ... resto del JSX (states: loading, invalid, unauthenticated, ready, processing, success, error)
 *   // ... sub-componentes InvitationCard y ChoiceCard
 * }
 */
