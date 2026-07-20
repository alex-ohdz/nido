import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabaseAdmin";
import { isAppAdmin } from "@/lib/isAppAdmin";
import type { Database } from "@/types/database";

export interface HouseholdRow {
  id:           string;
  name:         string;
  created_at:   string;
  memberCount:  number;
  owner: {
    memberId:    string;
    userId:      string;
    email:       string;
    displayName: string;
  } | null;
}

export async function GET() {
  const cookieStore = await cookies();
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } },
  );

  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user || !isAppAdmin(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminClient();

  const [{ data: households }, { data: allMembers }] = await Promise.all([
    admin.from("households").select("id, name, created_at").order("created_at", { ascending: false }),
    admin.from("household_members").select("id, household_id, user_id, role, is_active").eq("is_active", true),
  ]);

  if (!households) return NextResponse.json([], { status: 200 });

  // Collect unique owner user IDs to fetch emails in one pass
  const ownerMap = new Map<string, { memberId: string; userId: string }>();
  for (const m of allMembers ?? []) {
    if (m.role === "owner" && !ownerMap.has(m.household_id)) {
      ownerMap.set(m.household_id, { memberId: m.id, userId: m.user_id });
    }
  }

  const uniqueUserIds = [...new Set([...ownerMap.values()].map(o => o.userId))];
  const userInfoMap = new Map<string, { email: string; displayName: string }>();
  await Promise.all(
    uniqueUserIds.map(async (uid) => {
      const { data: { user: u } } = await admin.auth.admin.getUserById(uid);
      if (u) userInfoMap.set(uid, { email: u.email ?? "", displayName: u.user_metadata?.display_name ?? "" });
    }),
  );

  const rows: HouseholdRow[] = households.map((h) => {
    const members   = (allMembers ?? []).filter(m => m.household_id === h.id);
    const ownerInfo = ownerMap.get(h.id);
    const userInfo  = ownerInfo ? userInfoMap.get(ownerInfo.userId) : undefined;

    return {
      id:          h.id,
      name:        h.name,
      created_at:  h.created_at,
      memberCount: members.length,
      owner: ownerInfo && userInfo ? {
        memberId:    ownerInfo.memberId,
        userId:      ownerInfo.userId,
        email:       userInfo.email,
        displayName: userInfo.displayName,
      } : null,
    };
  });

  return NextResponse.json(rows);
}
