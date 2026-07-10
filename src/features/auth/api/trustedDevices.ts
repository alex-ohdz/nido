import { supabase } from '@/lib/supabaseClient'

const COOKIE = 'nido_dt'
const MS_30D = 30 * 24 * 60 * 60 * 1000

function genToken(): string {
  const buf = new Uint8Array(32)
  crypto.getRandomValues(buf)
  return Array.from(buf, b => b.toString(16).padStart(2, '0')).join('')
}

function readCookie(): string | null {
  if (typeof document === 'undefined') return null
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`))
  return m ? decodeURIComponent(m[1]) : null
}

function writeCookie(token: string): void {
  const exp = new Date(Date.now() + MS_30D).toUTCString()
  document.cookie = `${COOKIE}=${encodeURIComponent(token)}; expires=${exp}; path=/; SameSite=Lax`
}

function clearCookie(): void {
  document.cookie = `${COOKIE}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
}

export async function isDeviceTrusted(userId: string): Promise<boolean> {
  const token = readCookie()
  if (!token) return false

  const { data } = await supabase
    .from('trusted_devices')
    .select('id')
    .eq('user_id', userId)
    .eq('device_token', token)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle()

  if (!data) {
    clearCookie()
    return false
  }

  await supabase
    .from('trusted_devices')
    .update({ last_used_at: new Date().toISOString() })
    .eq('device_token', token)

  return true
}

export async function trustDevice(userId: string): Promise<void> {
  const token = generateToken()
  const expiresAt = new Date(Date.now() + MS_30D).toISOString()
  const deviceName = buildDeviceName()

  await supabase.from('trusted_devices').insert({
    user_id: userId,
    device_token: token,
    device_name: deviceName,
    expires_at: expiresAt,
  })

  writeCookie(token)
}

export async function listTrustedDevices(userId: string) {
  const { data } = await supabase
    .from('trusted_devices')
    .select('id, device_name, last_used_at, expires_at, created_at')
    .eq('user_id', userId)
    .gt('expires_at', new Date().toISOString())
    .order('last_used_at', { ascending: false })
  return data ?? []
}

export async function revokeTrustedDevice(deviceId: string): Promise<void> {
  await supabase.from('trusted_devices').delete().eq('id', deviceId)
}

export async function revokeAllTrustedDevices(userId: string): Promise<void> {
  await supabase.from('trusted_devices').delete().eq('user_id', userId)
  clearCookie()
}

// ─── helpers ────────────────────────────────────────────────────────────────

function generateToken() { return genToken() }

function buildDeviceName(): string {
  const ua = navigator.userAgent
  let os = 'Desconocido'
  if (ua.includes('Windows')) os = 'Windows'
  else if (ua.includes('Mac')) os = 'Mac'
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS'
  else if (ua.includes('Android')) os = 'Android'
  else if (ua.includes('Linux')) os = 'Linux'

  const date = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
  return `${os} · ${date}`
}
