import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabaseAdmin";
import { isAppAdmin } from "@/lib/isAppAdmin";
import type { Database } from "@/types/database";

export async function POST(request: Request) {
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

  const body = await request.json() as {
    householdName: string;
    ownerEmail: string;
    ownerPassword: string;
    ownerDisplayName: string;
  };
  const { householdName, ownerEmail, ownerPassword, ownerDisplayName } = body;

  if (!householdName || !ownerEmail || !ownerPassword || !ownerDisplayName) {
    return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 });
  }
  if (ownerPassword.length < 8) {
    return NextResponse.json({ error: "La contraseña debe tener al menos 8 caracteres" }, { status: 400 });
  }

  // Validate admin client before any DB writes
  let admin: ReturnType<typeof createAdminClient>;
  try {
    admin = createAdminClient();
  } catch {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY no está configurada en .env.local" },
      { status: 500 },
    );
  }

  // Quick probe — 401 here means service role key is the anon key or otherwise wrong
  const { error: probeErr } = await admin.auth.admin.listUsers({ perPage: 1 });
  if (probeErr) {
    const status = (probeErr as unknown as { status?: number }).status ?? 0;
    if (status === 401) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY es inválida — cópiala de Supabase → Settings → API → service_role y reinicia pnpm dev" },
        { status: 500 },
      );
    }
    return NextResponse.json({ error: `Error de configuración: ${probeErr.message}` }, { status: 500 });
  }

  // 1. Create household
  const { data: household, error: houseErr } = await admin
    .from("households")
    .insert({ name: householdName })
    .select("id, name, created_at")
    .single();

  if (houseErr || !household) {
    return NextResponse.json({ error: houseErr?.message ?? "Error al crear hogar" }, { status: 500 });
  }

  // 2. Create auth user — or reuse existing if the email is already registered
  let ownerId: string;
  let isExistingUser = false;

  const { data: { user: newUser }, error: userErr } = await admin.auth.admin.createUser({
    email: ownerEmail,
    password: ownerPassword,
    email_confirm: true,
    user_metadata: { display_name: ownerDisplayName },
  });

  if (userErr) {
    const errStatus = (userErr as unknown as { status?: number }).status ?? 0;
    // 422 = email already registered
    const emailTaken =
      errStatus === 422 ||
      userErr.message?.toLowerCase().includes("already") ||
      userErr.message?.toLowerCase().includes("exist");

    if (emailTaken) {
      const { data: listData, error: listErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
      if (listErr) {
        await admin.from("households").delete().eq("id", household.id);
        return NextResponse.json({ error: listErr.message }, { status: 500 });
      }
      const existing = listData.users.find(
        (u) => u.email?.toLowerCase() === ownerEmail.toLowerCase(),
      );
      if (!existing) {
        await admin.from("households").delete().eq("id", household.id);
        return NextResponse.json({ error: "El usuario no se pudo localizar" }, { status: 422 });
      }
      ownerId = existing.id;
      isExistingUser = true;
    } else {
      await admin.from("households").delete().eq("id", household.id);
      return NextResponse.json({ error: userErr.message ?? "Error al crear usuario" }, { status: 422 });
    }
  } else if (!newUser) {
    await admin.from("households").delete().eq("id", household.id);
    return NextResponse.json({ error: "Error al crear usuario" }, { status: 422 });
  } else {
    ownerId = newUser.id;
  }

  // 3. Deactivate any other active memberships for the owner
  await admin
    .from("household_members")
    .update({ is_active: false, left_at: new Date().toISOString() })
    .eq("user_id", ownerId)
    .neq("household_id", household.id);

  // 4. Add as owner of the new household
  const { error: memberErr } = await admin
    .from("household_members")
    .insert({ household_id: household.id, user_id: ownerId, role: "owner", is_active: true });

  if (memberErr) {
    if (!isExistingUser) await admin.auth.admin.deleteUser(ownerId);
    await admin.from("households").delete().eq("id", household.id);
    return NextResponse.json({ error: memberErr.message }, { status: 500 });
  }

  return NextResponse.json({
    household: { id: household.id, name: household.name },
    owner: { email: ownerEmail, displayName: ownerDisplayName },
    existingUser: isExistingUser,
  });
}
