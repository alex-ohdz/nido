"use client";

import { useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useHousehold } from "@/contexts";
import { useAuth } from "@/contexts/AuthContext";
import {
  getMemberInfo,
  // TODO(smtp): descomentar cuando haya proveedor de correo propio
  // getPendingInvitations,
  // createInvitation,
  // revokeInvitation,
  removeMember,
  changeMemberRole,
  renameHousehold,
  type MemberInfo,
  type PendingInvitation,
} from "@/features/finanzas/api/household";

export type { MemberInfo, PendingInvitation };

export interface UseHouseholdPanelReturn {
  loading:           boolean;
  householdId:       string;
  householdName:     string;
  memberInfo:        MemberInfo[];
  // TODO(smtp): invitations siempre vacío hasta tener SMTP
  invitations:       PendingInvitation[];
  inviteModalOpen:   boolean;
  createModalOpen:   boolean;
  editingName:       boolean;
  newName:           string;
  currentUserId:     string;
  openInviteModal:   () => void;
  closeInviteModal:  () => void;
  openCreateModal:   () => void;
  closeCreateModal:  () => void;
  startEditName:     () => void;
  setNewName:        (v: string) => void;
  handleSaveName:    () => Promise<void>;
  handleRemoveMember:     (memberId: string) => Promise<void>;
  handleChangeRole:       (memberId: string, role: "owner" | "member") => Promise<void>;
  // TODO(smtp): descomentar cuando haya proveedor de correo propio
  // handleRevokeInvitation:  (invitationId: string) => Promise<void>;
  // handleCreateInvitation:  (email: string, role: "owner" | "member") => Promise<PendingInvitation>;
  handleMemberCreated: () => void;
  handleResetPassword: (memberId: string, newPassword: string) => Promise<void>;
}

export function useHouseholdPanel(): UseHouseholdPanelReturn {
  const { householdId, householdName, role } = useHousehold();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isOwner = role === "owner";

  const [inviteModalOpen,  setInviteModalOpen]  = useState(false);
  const [createModalOpen,  setCreateModalOpen]  = useState(false);
  const [editingName,      setEditingName]      = useState(false);
  const [newName,          setNewName]          = useState(householdName);

  const { data: memberInfo = [], isPending: l1 } = useQuery({
    queryKey:  ["householdMembers", householdId],
    queryFn:   () => getMemberInfo(householdId),
    enabled:   !!householdId && isOwner,
    staleTime: 2 * 60 * 1000,
  });

  // TODO(smtp): reactivar esta query cuando haya proveedor de correo propio.
  // Requiere SMTP para enviar el enlace de invitación al destinatario.
  // const { data: invitations = [], isPending: l2 } = useQuery({
  //   queryKey:  ["householdInvitations", householdId],
  //   queryFn:   () => getPendingInvitations(householdId),
  //   enabled:   !!householdId && isOwner,
  //   staleTime: 2 * 60 * 1000,
  // });

  const invalidateMembers = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["householdMembers", householdId] });
    void queryClient.invalidateQueries({ queryKey: ["household",        user?.id ?? ""] });
  }, [queryClient, householdId, user?.id]);

  // TODO(smtp): reactivar cuando haya SMTP
  // const invalidateInvitations = useCallback(() => {
  //   void queryClient.invalidateQueries({ queryKey: ["householdInvitations", householdId] });
  // }, [queryClient, householdId]);

  const openInviteModal   = useCallback(() => setInviteModalOpen(true),   []);
  const closeInviteModal  = useCallback(() => setInviteModalOpen(false),  []);
  const openCreateModal   = useCallback(() => setCreateModalOpen(true),   []);
  const closeCreateModal  = useCallback(() => setCreateModalOpen(false),  []);

  const handleMemberCreated = useCallback(() => {
    invalidateMembers();
  }, [invalidateMembers]);

  const handleResetPassword = useCallback(async (memberId: string, newPassword: string) => {
    const res = await fetch("/api/household/reset-member-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId, householdId, newPassword }),
    });
    if (!res.ok) {
      const data = await res.json() as { error?: string };
      throw new Error(data.error ?? "Error al cambiar contraseña");
    }
  }, [householdId]);

  const startEditName = useCallback(() => {
    setNewName(householdName);
    setEditingName(true);
  }, [householdName]);

  const handleSaveName = useCallback(async () => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === householdName) { setEditingName(false); return; }
    await renameHousehold(householdId, trimmed);
    void queryClient.invalidateQueries({ queryKey: ["household", user?.id ?? ""] });
    setEditingName(false);
  }, [newName, householdName, householdId, queryClient, user?.id]);

  const handleRemoveMember = useCallback(async (memberId: string) => {
    await removeMember(memberId);
    invalidateMembers();
  }, [invalidateMembers]);

  const handleChangeRole = useCallback(async (memberId: string, newRole: "owner" | "member") => {
    await changeMemberRole(memberId, newRole);
    invalidateMembers();
  }, [invalidateMembers]);

  // TODO(smtp): descomentar y conectar al modal de invitación cuando haya SMTP
  // const handleRevokeInvitation = useCallback(async (invitationId: string) => {
  //   await revokeInvitation(invitationId);
  //   invalidateInvitations();
  // }, [invalidateInvitations]);
  //
  // const handleCreateInvitation = useCallback(async (email: string, invRole: "owner" | "member") => {
  //   const inv = await createInvitation(householdId, email, invRole);
  //   invalidateInvitations();
  //   return inv;
  // }, [householdId, invalidateInvitations]);

  return {
    loading: !householdId || l1,
    householdId,
    householdName,
    memberInfo,
    invitations: [], // TODO(smtp): reemplazar con la query cuando haya SMTP
    inviteModalOpen,
    createModalOpen,
    editingName,
    newName,
    currentUserId: user?.id ?? "",
    openInviteModal,
    closeInviteModal,
    openCreateModal,
    closeCreateModal,
    startEditName,
    setNewName,
    handleSaveName,
    handleRemoveMember,
    handleChangeRole,
    // TODO(smtp): añadir handleRevokeInvitation y handleCreateInvitation aquí
    handleMemberCreated,
    handleResetPassword,
  };
}
