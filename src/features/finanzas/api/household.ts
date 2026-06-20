import { supabase } from '@/lib/supabaseClient';

export interface MemberInfo {
  member_id:    string;
  user_id:      string;
  role:         "owner" | "member";
  joined_at:    string;
  email:        string;
  display_name: string;
}

export interface PendingInvitation {
  id:            string;
  invited_email: string;
  role:          "owner" | "member";
  token:         string;
  expires_at:    string;
  created_at:    string;
}

export async function getMemberInfo(householdId: string): Promise<MemberInfo[]> {
  const { data, error } = await supabase.rpc('get_household_member_info', {
    p_household_id: householdId,
  });
  if (error) throw error;
  return (data ?? []) as MemberInfo[];
}

export async function getPendingInvitations(householdId: string): Promise<PendingInvitation[]> {
  const { data, error } = await supabase
    .from('household_invitations')
    .select('id, invited_email, role, token, expires_at, created_at')
    .eq('household_id', householdId)
    .is('accepted_at', null)
    .is('declined_at', null)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as PendingInvitation[];
}

export async function createInvitation(
  householdId:  string,
  invitedEmail: string,
  role:         "owner" | "member" = "member",
): Promise<PendingInvitation> {
  const { data, error } = await supabase
    .from('household_invitations')
    .insert({ household_id: householdId, invited_email: invitedEmail, role })
    .select('id, invited_email, role, token, expires_at, created_at')
    .single();
  if (error) throw error;
  return data as PendingInvitation;
}

export async function revokeInvitation(invitationId: string): Promise<void> {
  const { error } = await supabase
    .from('household_invitations')
    .delete()
    .eq('id', invitationId);
  if (error) throw error;
}

export async function removeMember(memberId: string): Promise<void> {
  const { error } = await supabase
    .from('household_members')
    .update({ is_active: false, left_at: new Date().toISOString() })
    .eq('id', memberId);
  if (error) throw error;
}

export async function changeMemberRole(memberId: string, role: "owner" | "member"): Promise<void> {
  const { error } = await supabase
    .from('household_members')
    .update({ role })
    .eq('id', memberId);
  if (error) throw error;
}

export async function renameHousehold(householdId: string, name: string): Promise<void> {
  const { error } = await supabase
    .from('households')
    .update({ name })
    .eq('id', householdId);
  if (error) throw error;
}

export interface InvitationPreview {
  id:             string;
  household_id:   string;
  household_name: string;
  invited_email:  string;
  role:           "owner" | "member";
  expires_at:     string;
}

export async function getInvitationByToken(token: string): Promise<InvitationPreview | null> {
  const { data, error } = await supabase.rpc('get_invitation_by_token', { p_token: token });
  if (error) throw error;
  return data as InvitationPreview | null;
}

export async function acceptInvitation(
  token:       string,
  migrateData: boolean,
): Promise<{ household_id: string; role: string }> {
  const { data, error } = await supabase.rpc('accept_household_invitation', {
    p_token:        token,
    p_migrate_data: migrateData,
  });
  if (error) throw error;
  return data as { household_id: string; role: string };
}
