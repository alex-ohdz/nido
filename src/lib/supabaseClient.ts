"use client";
import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database';

// createBrowserClient stores the session in cookies so it stays in sync
// with the middleware's createServerClient (both read/write the same cookies).
// The legacy createClient used localStorage, which drifted out of sync when
// the middleware refreshed the JWT — causing "Unauthorized" on API calls.
export const supabase = createBrowserClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);
