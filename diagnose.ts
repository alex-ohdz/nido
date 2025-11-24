/**
 * Diagnostic script - Check trigger and RLS status
 */

import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function diagnose() {
  console.log('🔍 DIAGNÓSTICO DE BASE DE DATOS\n');
  
  // Try to insert directly into users table (this should fail with RLS)
  console.log('1. Intentando INSERT directo en users (debería fallar con RLS)...');
  const testUserId = crypto.randomUUID();
  const { error: insertError } = await supabase
    .from('users')
    .insert({
      id: testUserId,
      email: 'test-direct@test.com',
      name: 'Test Direct',
    });
  
  if (insertError) {
    console.log('   ❌ Error (esperado):', insertError.message);
  } else {
    console.log('   ✅ INSERT exitoso (no debería pasar)');
  }
  
  console.log('\n---\n');
  
  // Check if we can query users with SELECT
  console.log('2. Intentando SELECT en users...');
  const { data: users, error: selectError } = await supabase
    .from('users')
    .select('count');
  
  if (selectError) {
    console.log('   ❌ Error:', selectError.message);
  } else {
    console.log('   ✅ SELECT exitoso, count:', users);
  }
  
  console.log('\n---\n');
  
  // Try auth signup and immediately check
  console.log('3. Intentando registro de usuario...');
  const timestamp = Date.now();
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: `diagnostic${timestamp}@gmail.com`,
    password: 'TestPassword123!',
    options: {
      data: { name: `Diagnostic ${timestamp}` },
    },
  });
  
  if (authError) {
    console.log('   ❌ Error en signup:', authError.message);
    return;
  }
  
  console.log('   ✅ Usuario creado:', authData.user?.id);
  console.log('   Email:', authData.user?.email);
  console.log('   Email confirmado:', authData.user?.email_confirmed_at ? 'Sí' : 'No');
  
  console.log('\n   Esperando 3 segundos para que el trigger se ejecute...');
  await new Promise(r => setTimeout(r, 3000));
  
  // Check if user was created in public.users
  console.log('\n4. Verificando si el trigger creó el registro...');
  const { data: publicUser, error: publicError } = await supabase
    .from('users')
    .select('*')
    .eq('id', authData.user!.id);
  
  if (publicError) {
    console.log('   ❌ Error al consultar:', publicError.message);
  } else if (!publicUser || publicUser.length === 0) {
    console.log('   ❌ No se encontró el usuario en public.users');
    console.log('   🔍 El trigger NO se ejecutó o falló silenciosamente');
  } else {
    console.log('   ✅ Usuario encontrado en public.users:');
    console.log('      ', JSON.stringify(publicUser, null, 2));
  }
  
  console.log('\n═══════════════════════════════════════════════════════');
  console.log('CONCLUSIÓN:');
  if (!publicUser || publicUser.length === 0) {
    console.log('❌ El trigger handle_new_user() NO está funcionando');
    console.log('');
    console.log('Posibles causas:');
    console.log('1. Las políticas RLS bloquean el INSERT del trigger');
    console.log('2. El trigger no está configurado correctamente');
    console.log('3. El trigger está en la tabla incorrecta');
    console.log('');
    console.log('Solución recomendada:');
    console.log('Ejecuta este SQL en Supabase Dashboard:');
    console.log('');
    console.log('ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;');
    console.log('ALTER TABLE public.settings DISABLE ROW LEVEL SECURITY;');
    console.log('');
    console.log('O crea las políticas correctamente con SECURITY DEFINER');
  } else {
    console.log('✅ Todo funciona correctamente');
  }
  console.log('═══════════════════════════════════════════════════════');
}

diagnose();
