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
    memberId: string;    // household_members.id
    householdId: string;
    newPassword: string;
  };
  const { memberId, householdId, newPassword } = body;

  if (!memberId || !householdId || !newPassword) {
    return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 });
  }
  if (newPassword.length < 8) {
    return NextResponse.json({ error: "La contraseña debe tener al menos 8 caracteres" }, { status: 400 });
  }

  // Verify caller is active owner
  const { data: callerMembership } = await supabase
    .from("household_members")
    .select("role")
    .eq("household_id", householdId)
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!callerMembership || callerMembership.role !== "owner") {
    return NextResponse.json({ error: "Solo el propietario puede cambiar contraseñas" }, { status: 403 });
  }

  // Get the target user_id from the membership record
  const { data: targetMembership } = await supabase
    .from("household_members")
    .select("user_id")
    .eq("id", memberId)
    .eq("household_id", householdId)
    .maybeSingle();

  if (!targetMembership) {
    return NextResponse.json({ error: "Miembro no encontrado" }, { status: 404 });
  }

  const admin = createAdminClient();
  const { error: updateErr } = await admin.auth.admin.updateUserById(
    targetMembership.user_id,
    { password: newPassword },
  );

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
