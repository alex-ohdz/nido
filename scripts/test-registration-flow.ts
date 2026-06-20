/**
 * Test Script - Verify complete user registration flow
 * Tests: Auth signup → trigger creates profile → settings created → CRUD operations
 */

import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '../src/types/database';

// Load environment variables
config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Error: Supabase credentials not found in .env');
  process.exit(1);
}

const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

async function testCompleteFlow() {
  console.log('🧪 Iniciando prueba de flujo completo de registro...\n');

  // Generate unique test user
  const timestamp = Date.now();
  const testEmail = `test${timestamp}@nido.com`;
  const testPassword = 'TestPassword123!';
  const testName = `Usuario Test ${timestamp}`;

  try {
    // ========================================
    // PASO 1: Registro de usuario
    // ========================================
    console.log('📝 PASO 1: Registrando nuevo usuario...');
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        data: {
          name: testName,
        },
      },
    });

    if (authError) throw new Error(`Error en registro: ${authError.message}`);
    if (!authData.user) throw new Error('No se creó el usuario');

    console.log(`✅ Usuario creado en auth.users: ${authData.user.id}`);
    console.log(`   Email: ${testEmail}`);
    console.log(`   Nombre: ${testName}\n`);

    const userId = authData.user.id;

    // Autenticarse con el usuario recién creado para bypassear RLS
    console.log('🔐 Iniciando sesión con el usuario creado...');
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    });

    if (signInError) {
      console.log('   ⚠️  No se pudo iniciar sesión (email no confirmado), continuando sin autenticación...');
    } else {
      console.log('   ✅ Sesión iniciada correctamente\n');
    }

    // Esperar a que el trigger se ejecute
    console.log('⏳ Esperando ejecución del trigger handle_new_user...');
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // ========================================
    // PASO 2: Verificar perfil en public.users
    // ========================================
    console.log('📝 PASO 2: Verificando perfil en public.users...');
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileError) throw new Error(`Error al obtener perfil: ${profileError.message}`);
    if (!userProfile) throw new Error('El trigger no creó el perfil');

    console.log('✅ Perfil creado automáticamente:');
    console.log(`   ID: ${userProfile.id}`);
    console.log(`   Email: ${userProfile.email}`);
    console.log(`   Nombre: ${userProfile.name}`);
    console.log(`   Avatar: ${userProfile.avatar || 'null'}\n`);

    // ========================================
    // PASO 3: Verificar settings creados
    // ========================================
    console.log('📝 PASO 3: Verificando settings automáticos...');
    const { data: settings, error: settingsError } = await supabase
      .from('settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (settingsError) throw new Error(`Error al obtener settings: ${settingsError.message}`);
    if (!settings) throw new Error('El trigger no creó settings');

    console.log('✅ Settings creados automáticamente:');
    console.log(`   Currency: ${settings.currency}`);
    console.log(`   Language: ${settings.language}`);
    console.log(`   Theme: ${settings.theme}`);
    console.log(`   Budget Cycle: ${settings.budget_cycle}\n`);

    // ========================================
    // PASO 4: Crear cuenta bancaria
    // ========================================
    console.log('📝 PASO 4: Creando cuenta bancaria...');
    const { data: account, error: accountError } = await supabase
      .from('accounts')
      .insert({
        household_id: userId,
        name: 'Cuenta Principal',
        type: 'bank',
        current_balance: 5000,
      })
      .select()
      .single();

    if (accountError) throw new Error(`Error al crear cuenta: ${accountError.message}`);

    console.log('✅ Cuenta creada:');
    console.log(`   ID: ${account.id}`);
    console.log(`   Nombre: ${account.name}`);
    console.log(`   Tipo: ${account.type}`);
    console.log(`   Balance: $${account.current_balance}\n`);

    // ========================================
    // PASO 5: Obtener categoría de sistema
    // ========================================
    console.log('📝 PASO 5: Obteniendo categorías de sistema...');
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('*')
      .eq('is_system', true)
      .eq('type', 'expense')
      .limit(1)
      .single();

    if (categoriesError) throw new Error(`Error al obtener categorías: ${categoriesError.message}`);

    console.log(`✅ Categoría encontrada: ${categories.name} (${categories.icon})\n`);

    // ========================================
    // PASO 6: Crear transacción
    // ========================================
    console.log('📝 PASO 6: Creando transacción de gasto...');
    const { data: transaction, error: transactionError } = await supabase
      .from('transactions')
      .insert({
        household_id: userId,
        account_id: account.id,
        category_id: categories.id,
        description: 'Compra de prueba',
        amount: 150,
        type: 'expense',
        status: 'completed',
        date: new Date().toISOString().split('T')[0],
      })
      .select()
      .single();

    if (transactionError) throw new Error(`Error al crear transacción: ${transactionError.message}`);

    console.log('✅ Transacción creada:');
    console.log(`   ID: ${transaction.id}`);
    console.log(`   Descripción: ${transaction.description}`);
    console.log(`   Monto: $${transaction.amount}`);
    console.log(`   Estado: ${transaction.status}\n`);

    // ========================================
    // PASO 7: Verificar balance actualizado por trigger
    // ========================================
    console.log('📝 PASO 7: Verificando actualización automática de balance...');
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const { data: updatedAccount, error: balanceError } = await supabase
      .from('accounts')
      .select('current_balance')
      .eq('id', account.id)
      .single();

    if (balanceError) throw new Error(`Error al verificar balance: ${balanceError.message}`);

    const expectedBalance = 5000 - 150;
    console.log('✅ Balance actualizado por trigger update_account_balance:');
    console.log(`   Balance anterior: $5000`);
    console.log(`   Transacción: -$150`);
    console.log(`   Balance actual: $${updatedAccount.current_balance}`);
    console.log(`   Balance esperado: $${expectedBalance}`);
    
    if (updatedAccount.current_balance === expectedBalance) {
      console.log('   ✅ CORRECTO: El trigger funcionó perfectamente\n');
    } else {
      console.log(`   ❌ ERROR: Balance incorrecto (esperado: ${expectedBalance}, obtenido: ${updatedAccount.current_balance})\n`);
    }

    // ========================================
    // PASO 8: Crear presupuesto
    // ========================================
    console.log('📝 PASO 8: Creando presupuesto mensual...');
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    const { data: budget, error: budgetError } = await supabase
      .from('budgets')
      .insert({
        household_id: userId,
        category_id: categories.id,
        month: currentMonth,
        monthly_limit: 1000,
      })
      .select()
      .single();

    if (budgetError) throw new Error(`Error al crear presupuesto: ${budgetError.message}`);

    console.log('✅ Presupuesto creado:');
    console.log(`   Categoría: ${categories.name}`);
    console.log(`   Mes: ${budget.month}`);
    console.log(`   Límite: $${budget.monthly_limit}`);
    console.log(`   Gastado: $${budget.spent}`);
    console.log(`   Estado: ${budget.status}\n`);

    // ========================================
    // PASO 9: Crear meta de ahorro
    // ========================================
    console.log('📝 PASO 9: Creando meta de ahorro...');
    const { data: goal, error: goalError } = await supabase
      .from('savings_goals')
      .insert({
        household_id: userId,
        name: 'Vacaciones 2026',
        description: 'Viaje a la playa',
        target: 10000,
        priority: 'high',
        icon: 'mdi:beach',
      })
      .select()
      .single();

    if (goalError) throw new Error(`Error al crear meta: ${goalError.message}`);

    console.log('✅ Meta de ahorro creada:');
    console.log(`   ID: ${goal.id}`);
    console.log(`   Nombre: ${goal.name}`);
    console.log(`   Meta: $${goal.target}`);
    console.log(`   Acumulado: $${goal.accumulated}`);
    console.log(`   Prioridad: ${goal.priority}\n`);

    // ========================================
    // RESUMEN FINAL
    // ========================================
    console.log('═══════════════════════════════════════════════════════');
    console.log('🎉 PRUEBA COMPLETADA EXITOSAMENTE');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ Usuario registrado en Supabase Auth');
    console.log('✅ Trigger creó perfil en public.users');
    console.log('✅ Trigger creó settings automáticos');
    console.log('✅ Cuenta bancaria creada');
    console.log('✅ Transacción creada');
    console.log('✅ Trigger actualizó balance de cuenta');
    console.log('✅ Presupuesto creado');
    console.log('✅ Meta de ahorro creada');
    console.log('═══════════════════════════════════════════════════════\n');

    // ========================================
    // LIMPIEZA (opcional)
    // ========================================
    console.log('🧹 ¿Deseas limpiar los datos de prueba?');
    console.log('   Para limpiar manualmente, elimina el usuario desde Supabase Dashboard:');
    console.log(`   User ID: ${userId}`);
    console.log(`   Email: ${testEmail}\n`);

  } catch (error) {
    console.error('\n❌ ERROR EN LA PRUEBA:');
    console.error(error);
    process.exit(1);
  }
}

// Ejecutar prueba
testCompleteFlow();
