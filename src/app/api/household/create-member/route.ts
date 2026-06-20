import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabaseAdmin";
import type { Database } from "@/types/database";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } },
  );

  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json() as {
    householdId: string;
    email: string;
    password: string;
    displayName: string;
    role?: "owner" | "member";
  };
  const { householdId, email, password, displayName, role = "member" } = body;

  if (!householdId || !email || !password || !displayName) {
    return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 });
  }

  // Verify caller is active owner of the household
  const { data: membership } = await supabase
    .from("household_members")
    .select("role")
    .eq("household_id", householdId)
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!membership || membership.role !== "owner") {
    return NextResponse.json({ error: "Solo el propietario puede crear cuentas" }, { status: 403 });
  }

  const admin = createAdminClient();

  // Create auth user
  const { data: { user: newUser }, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { display_name: displayName },
  });

  if (createErr || !newUser) {
    const msg = createErr?.message ?? "Error al crear usuario";
    return NextResponse.json({ error: msg }, { status: 422 });
  }

  // Deactivate any auto-created memberships (if a trigger created a personal household)
  await admin
    .from("household_members")
    .update({ is_active: false, left_at: new Date().toISOString() })
    .eq("user_id", newUser.id)
    .neq("household_id", householdId);

  // Add to target household
  const { data: newMember, error: memberErr } = await admin
    .from("household_members")
    .insert({ household_id: householdId, user_id: newUser.id, role, is_active: true })
    .select("id, user_id, role, joined_at")
    .single();

  if (memberErr) {
    // Rollback: delete the auth user we just created
    await admin.auth.admin.deleteUser(newUser.id);
    return NextResponse.json({ error: memberErr.message }, { status: 500 });
  }

  return NextResponse.json({ member: newMember, userId: newUser.id, email });
}
