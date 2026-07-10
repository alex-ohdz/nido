import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'
import * as path from 'path'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://eybajtqnogxitlwxmhnq.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5YmFqdHFub2d4aXRsd3htaG5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQwMDIxMzAsImV4cCI6MjA3OTU3ODEzMH0.aO1x8eBVaYEqmv6tbnJU09GyubaeP59sd8NVNaAJsjg'

async function executeSchema() {
  console.log('🔄 Ejecutando Schema v2.0 en Supabase...\n')
  console.log('⚠️  NOTA: Este script requiere permisos de administrador en Supabase')
  console.log('   Para ejecutarlo completamente, usa el SQL Editor en el Dashboard de Supabase.\n')
  
  // Leer el archivo schema
  const schemaPath = path.join(__dirname, 'supabase', 'schema-v2.sql')
  let schema: string
  
  try {
    schema = fs.readFileSync(schemaPath, 'utf-8')
    console.log('✅ Schema v2.0 cargado correctamente')
    console.log(`   Tamaño: ${(schema.length / 1024).toFixed(2)} KB\n`)
  } catch (error) {
    console.error('❌ Error al leer schema-v2.sql:', error)
    return
  }

  // Crear cliente de Supabase
  const supabase = createClient(supabaseUrl, supabaseAnonKey)

  console.log('📋 Instrucciones para ejecutar el schema:\n')
  console.log('1. Ve a tu proyecto en Supabase: https://supabase.com/dashboard')
  console.log('2. Navega a "SQL Editor" en el menú lateral')
  console.log('3. Crea una nueva query')
  console.log('4. Copia el contenido de: supabase/schema-v2.sql')
  console.log('5. Pega en el editor y ejecuta (Run)\n')

  console.log('💡 Alternativamente, si tienes Supabase CLI instalado:\n')
  console.log('   supabase db reset --db-url "postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres"')
  console.log('   supabase db push\n')

  console.log('📄 Vista previa del schema:')
  console.log('─'.repeat(60))
  
  // Mostrar las primeras líneas del schema
  const lines = schema.split('\n')
  const preview = lines.slice(0, 30).join('\n')
  console.log(preview)
  console.log('\n... (ver archivo completo en supabase/schema-v2.sql)')
  console.log('─'.repeat(60))

  // Intentar verificar conexión
  console.log('\n🔍 Verificando conexión con Supabase...')
  
  try {
    const { error } = await supabase.from('_health').select('*').limit(1)
    
    if (error && error.message.includes('relation "_health" does not exist')) {
      console.log('✅ Conexión exitosa (base de datos vacía, lista para schema)')
    } else if (!error) {
      console.log('✅ Conexión exitosa')
    } else {
      console.log('⚠️  Base de datos conectada pero sin permisos suficientes')
    }
  } catch (err) {
    console.error('❌ Error de conexión:', err)
  }

  console.log('\n📊 Resumen del Schema v2.0:')
  console.log('─'.repeat(60))
  console.log('• 9 tablas principales')
  console.log('• 8 ENUMs personalizados')
  console.log('• 4 triggers automáticos')
  console.log('• Row Level Security (RLS) habilitado')
  console.log('• Integración con Supabase Auth')
  console.log('• 13 categorías predefinidas')
  console.log('• Función de recálculo de balances')
  console.log('─'.repeat(60))

  console.log('\n🎯 Características principales:')
  console.log('✅ Triggers corregidos (RETURN OLD/NEW apropiado)')
  console.log('✅ Status de transacciones respetado en balances')
  console.log('✅ Tabla persons escalable (sin hardcodeo)')
  console.log('✅ ENUMs para validación fuerte')
  console.log('✅ Índices optimizados')
  console.log('✅ Constraints de integridad mejorados')

  console.log('\n✨ ¡Listo! Ejecuta el schema siguiendo las instrucciones arriba.')
}

executeSchema()
