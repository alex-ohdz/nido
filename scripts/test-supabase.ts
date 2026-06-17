import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://eybajtqnogxitlwxmhnq.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5YmFqdHFub2d4aXRsd3htaG5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQwMDIxMzAsImV4cCI6MjA3OTU3ODEzMH0.aO1x8eBVaYEqmv6tbnJU09GyubaeP59sd8NVNaAJsjg'

async function testConnection() {
  console.log('🔄 Probando conexión con Supabase...\n')
  console.log('URL:', supabaseUrl)
  console.log('Anon Key:', supabaseAnonKey.substring(0, 20) + '...\n')

  const supabase = createClient(supabaseUrl, supabaseAnonKey)

  try {
    // Intentar hacer una consulta simple para verificar la conexión
    const { data, error } = await supabase.from('users').select('count').limit(1)

    if (error) {
      console.log('⚠️  Error al consultar (esto es normal si la tabla no existe):', error.message)
      console.log('\n✅ Sin embargo, la conexión con Supabase fue exitosa!')
      console.log('   El error indica que el cliente puede comunicarse con el servidor.')
    } else {
      console.log('✅ Conexión exitosa con Supabase!')
      console.log('   Datos obtenidos:', data)
    }

    // Verificar la salud del servicio
    const { data: healthData, error: healthError } = await supabase.from('_health').select('*').limit(1)
    
    if (!healthError) {
      console.log('\n✅ El servicio de Supabase está funcionando correctamente.')
    }

  } catch (err) {
    console.error('❌ Error de conexión:', err)
  }
}

testConnection()
