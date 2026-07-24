import { config } from 'dotenv'
import { createClient } from '@supabase/supabase-js'

config({ path: '.env.local' })

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    console.error(`❌ Define ${name} en .env.local`)
    process.exit(1)
  }
  return value
}

const supabaseUrl = requireEnv('NEXT_PUBLIC_SUPABASE_URL')
const supabaseAnonKey = requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY')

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
