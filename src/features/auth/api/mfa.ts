import { supabase } from '@/lib/supabaseClient'

export interface MfaFactor {
  id: string
  type: 'totp'
  status: 'verified' | 'unverified'
  friendly_name?: string
  created_at: string
  updated_at: string
}

export interface EnrollResult {
  factorId: string
  qrCode: string
  secret: string
}

export async function enrollTotp(): Promise<EnrollResult | null> {
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' })
  if (error || !data) return null
  return {
    factorId: data.id,
    qrCode:   data.totp.qr_code,
    secret:   data.totp.secret,
  }
}

export async function confirmEnrollment(factorId: string, code: string): Promise<boolean> {
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code })
  return !error
}

export async function unenrollTotp(factorId: string): Promise<boolean> {
  const { error } = await supabase.auth.mfa.unenroll({ factorId })
  return !error
}

export async function listFactors(): Promise<MfaFactor[]> {
  const { data, error } = await supabase.auth.mfa.listFactors()
  if (error || !data) return []
  return (data.totp ?? []) as unknown as MfaFactor[]
}

export async function getVerifiedFactor(): Promise<MfaFactor | null> {
  const factors = await listFactors()
  return factors.find(f => f.status === 'verified') ?? null
}

export async function hasMfaEnabled(): Promise<boolean> {
  const factor = await getVerifiedFactor()
  return factor !== null
}
