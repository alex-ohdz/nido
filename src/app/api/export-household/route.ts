import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

// ── CRC-32 ────────────────────────────────────────────────────────────────────
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c;
  }
  return t;
})();

function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of data) c = (c >>> 8) ^ CRC_TABLE[(c ^ byte) & 0xff];
  return (c ^ 0xffffffff) >>> 0;
}

// ── Store-method ZIP (no compression, no external deps) ───────────────────────
function makeZip(files: Array<{ name: string; data: Uint8Array }>): Uint8Array {
  const enc      = new TextEncoder();
  const parts:   Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let   offset   = 0;

  const now     = new Date();
  const dosDate = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) >>> 0;
  const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) >>> 0;

  for (const file of files) {
    const nameBuf = enc.encode(file.name);
    const crc     = crc32(file.data);
    const size    = file.data.length;

    const lh = new DataView(new ArrayBuffer(30 + nameBuf.length));
    lh.setUint32(0,  0x04034b50,      true);
    lh.setUint16(4,  20,              true);
    lh.setUint16(6,  0,               true);
    lh.setUint16(8,  0,               true); // STORE
    lh.setUint16(10, dosTime,         true);
    lh.setUint16(12, dosDate,         true);
    lh.setUint32(14, crc,             true);
    lh.setUint32(18, size,            true);
    lh.setUint32(22, size,            true);
    lh.setUint16(26, nameBuf.length,  true);
    lh.setUint16(28, 0,               true);
    new Uint8Array(lh.buffer).set(nameBuf, 30);
    parts.push(new Uint8Array(lh.buffer), file.data);

    const cd = new DataView(new ArrayBuffer(46 + nameBuf.length));
    cd.setUint32(0,  0x02014b50,      true);
    cd.setUint16(4,  20,              true);
    cd.setUint16(6,  20,              true);
    cd.setUint16(8,  0,               true);
    cd.setUint16(10, 0,               true);
    cd.setUint16(12, dosTime,         true);
    cd.setUint16(14, dosDate,         true);
    cd.setUint32(16, crc,             true);
    cd.setUint32(20, size,            true);
    cd.setUint32(24, size,            true);
    cd.setUint16(28, nameBuf.length,  true);
    cd.setUint16(30, 0,               true);
    cd.setUint16(32, 0,               true);
    cd.setUint16(34, 0,               true);
    cd.setUint16(36, 0,               true);
    cd.setUint32(38, 0,               true);
    cd.setUint32(42, offset,          true);
    new Uint8Array(cd.buffer).set(nameBuf, 46);
    central.push(new Uint8Array(cd.buffer));

    offset += 30 + nameBuf.length + size;
  }

  const cdBuf = concat(central);
  const eocd  = new DataView(new ArrayBuffer(22));
  eocd.setUint32(0,  0x06054b50,    true);
  eocd.setUint16(4,  0,             true);
  eocd.setUint16(6,  0,             true);
  eocd.setUint16(8,  files.length,  true);
  eocd.setUint16(10, files.length,  true);
  eocd.setUint32(12, cdBuf.length,  true);
  eocd.setUint32(16, offset,        true);
  eocd.setUint16(20, 0,             true);

  return concat([...parts, cdBuf, new Uint8Array(eocd.buffer)]);
}

function concat(arrays: Uint8Array[]): Uint8Array {
  const total = arrays.reduce((s, a) => s + a.length, 0);
  const out   = new Uint8Array(total);
  let   pos   = 0;
  for (const a of arrays) { out.set(a, pos); pos += a.length; }
  return out;
}

// ── CSV helpers ───────────────────────────────────────────────────────────────
function cell(v: unknown): string {
  if (v === null || v === undefined) return '""';
  return `"${String(v).replace(/"/g, '""')}"`;
}
function toCsv(header: string[], rows: unknown[][]): Uint8Array {
  const lines = [header.map(cell).join(",")];
  for (const row of rows) lines.push(row.map(cell).join(","));
  return new TextEncoder().encode("﻿" + lines.join("\r\n")); // BOM for Excel
}

// ── Route Handler ─────────────────────────────────────────────────────────────
export async function GET() {
  const cookieStore = await cookies();

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: () => { /* read-only in GET */ },
      },
    },
  );

  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Single-round parallel fetch — RLS scopes everything to the active household
  const [txRes, accRes, persRes, budRes, goalRes, catRes] = await Promise.all([
    supabase.from("transactions").select("date,description,type,amount,status,note,payment_method,account_id,category_id,person_id").order("date", { ascending: false }),
    supabase.from("accounts").select("id,name,type,current_balance,status"),
    supabase.from("persons").select("id,name,is_default"),
    supabase.from("budgets").select("month,monthly_limit,spent,status,category_id"),
    supabase.from("savings_goals").select("name,description,target,accumulated,priority,completed,due_date"),
    supabase.from("categories").select("id,name,type,icon,is_system"),
  ]);

  const accounts   = accRes.data  ?? [];
  const persons    = persRes.data ?? [];
  const categories = catRes.data  ?? [];

  // Lookup maps
  const accMap  = new Map(accounts.map(a => [a.id, a.name]));
  const persMap = new Map(persons.map(p => [p.id, p.name]));
  const catMap  = new Map(categories.map(c => [c.id, c.name]));

  // Transactions
  const txCsv = toCsv(
    ["Fecha", "Tipo", "Monto", "Descripción", "Cuenta", "Categoría", "Persona", "Estado", "Método", "Nota"],
    (txRes.data ?? []).map(t => [
      t.date?.slice(0, 10) ?? "",
      t.type === "income" ? "Ingreso" : "Gasto",
      t.amount,
      t.description ?? "",
      accMap.get(t.account_id)         ?? t.account_id,
      catMap.get(t.category_id ?? "")  ?? "",
      t.person_id ? (persMap.get(t.person_id) ?? "") : "",
      t.status         ?? "",
      t.payment_method ?? "",
      t.note           ?? "",
    ]),
  );

  // Accounts
  const accCsv = toCsv(
    ["Nombre", "Tipo", "Saldo actual", "Estado"],
    accounts.map(a => [a.name, a.type, a.current_balance, a.status]),
  );

  // Persons
  const persCsv = toCsv(
    ["Nombre", "Predeterminado"],
    persons.map(p => [p.name, p.is_default ? "Sí" : "No"]),
  );

  // Budgets
  const budCsv = toCsv(
    ["Mes", "Categoría", "Límite", "Gastado", "Estado"],
    (budRes.data ?? []).map(b => [
      b.month,
      catMap.get(b.category_id) ?? b.category_id,
      b.monthly_limit,
      b.spent,
      b.status,
    ]),
  );

  // Savings goals
  const goalCsv = toCsv(
    ["Nombre", "Descripción", "Objetivo", "Acumulado", "Prioridad", "Estado", "Fecha límite"],
    (goalRes.data ?? []).map(g => [
      g.name,
      g.description  ?? "",
      g.target       ?? "",
      g.accumulated,
      g.priority,
      g.completed ? "Completada" : "Activa",
      g.due_date     ?? "",
    ]),
  );

  // Categories (custom only)
  const catCsv = toCsv(
    ["Nombre", "Tipo", "Icono"],
    categories.filter(c => !c.is_system).map(c => [c.name, c.type, c.icon]),
  );

  const zip      = makeZip([
    { name: "transacciones.csv", data: txCsv   },
    { name: "cuentas.csv",       data: accCsv  },
    { name: "personas.csv",      data: persCsv },
    { name: "presupuestos.csv",  data: budCsv  },
    { name: "metas_ahorro.csv",  data: goalCsv },
    { name: "categorias.csv",    data: catCsv  },
  ]);

  const date     = new Date().toISOString().slice(0, 10);
  const filename = `nido-export-${date}.zip`;

  return new Response(zip.buffer as ArrayBuffer, {
    status: 200,
    headers: {
      "Content-Type":        "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length":      String(zip.length),
    },
  });
}
