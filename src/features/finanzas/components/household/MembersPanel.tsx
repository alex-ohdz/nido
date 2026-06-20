"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
// TODO(smtp): descomentar cuando haya proveedor de correo propio
// import { InviteModal } from "./InviteModal";
import { CreateMemberModal } from "./CreateMemberModal";
import { useHouseholdPanel } from "@/features/finanzas/hooks/useHouseholdPanel";
import { fmtLocalDate } from "@/lib";

const ROLE_LABEL: Record<"owner" | "member", string> = {
  owner:  "Propietario",
  member: "Miembro",
};

function Avatar({ name, isOwner }: { name: string; isOwner: boolean }) {
  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
      isOwner ? "bg-lime-400/15 text-lime-400" : "bg-zinc-800 text-zinc-400"
    }`}>
      {name[0]?.toUpperCase() ?? "?"}
    </div>
  );
}

export function MembersPanel() {
  const {
    loading,
    householdId,
    householdName,
    memberInfo,
    // TODO(smtp): invitations siempre [] hasta tener SMTP
    // invitations,
    // inviteModalOpen,
    createModalOpen,
    editingName,
    newName,
    currentUserId,
    // TODO(smtp): openInviteModal / closeInviteModal
    // openInviteModal,
    // closeInviteModal,
    openCreateModal,
    closeCreateModal,
    startEditName,
    setNewName,
    handleSaveName,
    handleRemoveMember,
    handleChangeRole,
    // TODO(smtp): handleRevokeInvitation / handleCreateInvitation
    // handleRevokeInvitation,
    // handleCreateInvitation,
    handleMemberCreated,
    handleResetPassword,
  } = useHouseholdPanel();

  const [confirmRemove,  setConfirmRemove]  = useState<{ id: string; name: string } | null>(null);
  const [resetTarget,    setResetTarget]    = useState<{ memberId: string; memberName: string } | null>(null);
  const [newPassword,    setNewPassword]    = useState("");
  const [showNewPass,    setShowNewPass]    = useState(false);
  const [resetting,      setResetting]      = useState(false);
  const [resetError,     setResetError]     = useState("");
  const [resetSuccess,   setResetSuccess]   = useState(false);

  const openResetModal = (memberId: string, memberName: string) => {
    setResetTarget({ memberId, memberName });
    setNewPassword(""); setResetError(""); setResetSuccess(false); setShowNewPass(true);
  };

  const handleDoReset = async () => {
    if (!resetTarget || newPassword.length < 8) {
      setResetError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    setResetError(""); setResetting(true);
    try {
      await handleResetPassword(resetTarget.memberId, newPassword);
      setResetSuccess(true);
    } catch (err: unknown) {
      setResetError(err instanceof Error ? err.message : "Error al cambiar contraseña");
    } finally {
      setResetting(false);
    }
  };

  return (
    <>
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl overflow-hidden">

        {/* Panel header */}
        <div className="px-5 py-4 border-b border-zinc-800/60 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Icon name="mdi:home-account" size={16} className="text-lime-400 shrink-0" />
            {editingName ? (
              <form
                onSubmit={(e) => { e.preventDefault(); void handleSaveName(); }}
                className="flex items-center gap-2 flex-1"
              >
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  maxLength={60}
                  className="flex-1 bg-zinc-800 border border-zinc-700 focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 rounded-lg px-2 py-1 text-sm text-zinc-100 outline-none"
                />
                <button type="submit" className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors">
                  <Icon name="lucide:check" size={13} className="text-lime-400" />
                </button>
                <button type="button" onClick={() => void handleSaveName()} className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors">
                  <Icon name="lucide:x" size={13} className="text-zinc-400" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-semibold text-zinc-100 truncate">{householdName}</span>
                <button onClick={startEditName} className="p-1 hover:bg-zinc-700/60 rounded transition-colors shrink-0" title="Renombrar hogar">
                  <Icon name="lucide:pencil" size={11} className="text-zinc-600 hover:text-zinc-300" />
                </button>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={openCreateModal}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors"
              title="Crear cuenta directamente"
            >
              <Icon name="lucide:user-round-plus" size={12} />
              Crear cuenta
            </button>
            {/* TODO(smtp): reactivar botón "Invitar" cuando haya proveedor de correo propio.
                Flujo: owner envía invitación → destinatario recibe email con enlace → acepta en /invite/[token].
                Requiere configurar SMTP en Supabase (Auth > SMTP Settings) o usar Resend/SendGrid/etc.
            <button
              onClick={openInviteModal}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-300 text-xs font-medium rounded-lg transition-colors"
            >
              <Icon name="lucide:mail-plus" size={12} />
              Invitar
            </button> */}
          </div>
        </div>

        {/* Members list */}
        {loading ? (
          <div className="space-y-px p-1">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-14 bg-zinc-800/30 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            <ul className="divide-y divide-zinc-800/40">
              {memberInfo.map((m) => {
                const isSelf = m.user_id === currentUserId;
                return (
                  <li key={m.member_id} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-800/20 transition-colors">
                    <Avatar name={m.display_name} isOwner={m.role === "owner"} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm text-zinc-200 truncate">{m.display_name}</p>
                        {isSelf && <span className="text-[10px] text-zinc-600 shrink-0">(tú)</span>}
                      </div>
                      <p className="text-[10px] text-zinc-600 truncate mt-0.5">{m.email}</p>
                    </div>

                    <span className={`shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full ${
                      m.role === "owner"
                        ? "bg-lime-400/10 text-lime-400"
                        : "bg-zinc-800 text-zinc-500"
                    }`}>
                      {ROLE_LABEL[m.role]}
                    </span>

                    {!isSelf && (
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          onClick={() => openResetModal(m.member_id, m.display_name)}
                          className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
                          title="Cambiar contraseña"
                        >
                          <Icon name="lucide:key-round" size={13} className="text-zinc-500 hover:text-zinc-300" />
                        </button>
                        <button
                          onClick={() => void handleChangeRole(m.member_id, m.role === "owner" ? "member" : "owner")}
                          className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
                          title={m.role === "owner" ? "Cambiar a Miembro" : "Cambiar a Propietario"}
                        >
                          <Icon name={m.role === "owner" ? "lucide:shield-off" : "lucide:shield"} size={13} className="text-zinc-500 hover:text-zinc-300" />
                        </button>
                        <button
                          onClick={() => setConfirmRemove({ id: m.member_id, name: m.display_name })}
                          className="p-1.5 hover:bg-red-400/10 rounded-lg transition-colors"
                          title="Expulsar del hogar"
                        >
                          <Icon name="lucide:user-minus" size={13} className="text-zinc-500 hover:text-red-400" />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* TODO(smtp): sección de invitaciones pendientes — descomentar junto con el botón "Invitar"
            {invitations.length > 0 && (
              <div className="border-t border-zinc-800/60">
                <div className="px-4 py-2.5">
                  <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-600">
                    Invitaciones pendientes
                  </p>
                </div>
                <ul className="divide-y divide-zinc-800/40">
                  {invitations.map((inv) => (
                    <li key={inv.id} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-800/20 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
                        <Icon name="lucide:mail" size={13} className="text-zinc-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-zinc-400 truncate">{inv.invited_email}</p>
                        <p className="text-[10px] text-zinc-600 mt-0.5">
                          Expira {fmtLocalDate(inv.expires_at, { month: "short", day: "numeric" })}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-500">
                        {ROLE_LABEL[inv.role as "owner" | "member"]}
                      </span>
                      <button
                        onClick={() => void handleRevokeInvitation(inv.id)}
                        className="p-1.5 hover:bg-red-400/10 rounded-lg transition-colors shrink-0"
                        title="Revocar invitación"
                      >
                        <Icon name="lucide:x" size={13} className="text-zinc-500 hover:text-red-400" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            */}
          </>
        )}
      </div>

      {/* ── Confirm remove member ── */}
      {confirmRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-red-400/10 flex items-center justify-center shrink-0">
                <Icon name="lucide:user-minus" size={16} className="text-red-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-100">Expulsar miembro</p>
                <p className="text-xs text-zinc-500 mt-1">
                  ¿Expulsar a{" "}
                  <span className="text-zinc-300">{confirmRemove.name}</span>?
                  Perderá acceso inmediatamente.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setConfirmRemove(null)} className="flex-1 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-lg transition-colors">
                Cancelar
              </button>
              <button
                onClick={async () => { await handleRemoveMember(confirmRemove.id); setConfirmRemove(null); }}
                className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-400 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Expulsar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Reset password modal ── */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => !resetting && setResetTarget(null)}>
          <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-sm mx-4 p-5 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center">
                  <Icon name="lucide:key-round" size={15} className="text-zinc-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-200">Cambiar contraseña</p>
                  <p className="text-[11px] text-zinc-500">{resetTarget.memberName}</p>
                </div>
              </div>
              <button onClick={() => setResetTarget(null)} className="text-zinc-600 hover:text-zinc-400"><Icon name="lucide:x" size={15} /></button>
            </div>

            {resetSuccess ? (
              <div className="flex flex-col items-center gap-3 py-4">
                <div className="w-10 h-10 rounded-full bg-lime-400/10 flex items-center justify-center">
                  <Icon name="lucide:check" size={18} className="text-lime-400" />
                </div>
                <p className="text-xs text-zinc-300 text-center">Contraseña actualizada correctamente.</p>
                <button onClick={() => setResetTarget(null)} className="px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors">
                  Listo
                </button>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-1">Nueva contraseña</label>
                  <div className="relative">
                    <input
                      type={showNewPass ? "text" : "password"}
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="Mínimo 8 caracteres"
                      className="w-full px-3 py-2 pr-10 bg-zinc-800 border border-zinc-700/60 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-lime-400/60 focus:border-lime-400/40 transition-all font-mono"
                    />
                    <button type="button" onClick={() => setShowNewPass(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400">
                      <Icon name={showNewPass ? "lucide:eye-off" : "lucide:eye"} size={14} />
                    </button>
                  </div>
                </div>

                {resetError && (
                  <div className="flex items-center gap-2 p-2.5 bg-red-400/10 border border-red-400/20 rounded-lg">
                    <Icon name="lucide:alert-circle" size={13} className="text-red-400 shrink-0" />
                    <p className="text-xs text-red-400">{resetError}</p>
                  </div>
                )}

                <div className="flex gap-2">
                  <button onClick={() => setResetTarget(null)} className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-300 text-xs font-medium rounded-lg transition-colors">
                    Cancelar
                  </button>
                  <button
                    onClick={() => void handleDoReset()}
                    disabled={resetting}
                    className="flex-1 py-2 bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-zinc-950 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {resetting ? <Spinner /> : "Actualizar"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TODO(smtp): reactivar InviteModal cuando haya SMTP
      <InviteModal
        isOpen={inviteModalOpen}
        onClose={closeInviteModal}
        onSubmit={handleCreateInvitation}
      /> */}

      {createModalOpen && (
        <CreateMemberModal
          householdId={householdId}
          onClose={closeCreateModal}
          onCreated={handleMemberCreated}
        />
      )}
    </>
  );
}

function Spinner() {
  return <div className="w-3.5 h-3.5 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />;
}
