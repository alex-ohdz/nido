/**
 * Check database state for test user
 */

import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '../src/types/database';

config();

const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function checkDatabase() {
  console.log('Verificando estado de la base de datos...\n');

  // Check auth users (requires service role key, so this might not work)
  const { data: authSession } = await supabase.auth.getSession();
  console.log('Sesión actual:', authSession.session ? 'Autenticado' : 'No autenticado');
  
  console.log('\n---\n');

  // Check all users in public.users
  const { data: allUsers, error: usersError } = await supabase
    .from('users')
    .select('*')
    .limit(5);

  console.log('Total usuarios en public.users:', allUsers?.length || 0);
  if (usersError) {
    console.log('Error en users:', usersError.message);
  } else if (allUsers && allUsers.length > 0) {
    console.log('Usuarios encontrados:');
    allUsers.forEach(u => console.log(`  - ${u.email} (${u.id})`));
  }

  console.log('\n---\n');

  // Check all settings
  const { data: allSettings, error: settingsError } = await supabase
    .from('settings')
    .select('*')
    .limit(5);

  console.log('Total settings en public.settings:', allSettings?.length || 0);
  if (settingsError) {
    console.log('Error en settings:', settingsError.message);
  } else if (allSettings && allSettings.length > 0) {
    console.log('Settings encontrados:');
    allSettings.forEach(s => console.log(`  - User: ${s.user_id}, Currency: ${s.currency}`));
  }

  console.log('\n---\n');

  // Check system categories
  const { data: categories, error: catError } = await supabase
    .from('categories')
    .select('*')
    .eq('is_system', true)
    .limit(5);

  console.log('Categorías de sistema:', categories?.length || 0);
  if (catError) {
    console.log('Error en categories:', catError.message);
  } else if (categories && categories.length > 0) {
    console.log('Categorías encontradas:');
    categories.forEach(c => console.log(`  - ${c.name} (${c.type})`));
  }
}

checkDatabase();
