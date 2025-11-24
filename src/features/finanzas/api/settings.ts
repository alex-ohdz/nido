/**
 * Settings API - CRUD operations for user settings
 */

import { supabase } from '@/lib/supabaseClient';
import type { Settings, SettingsUpdate } from '../types';

/**
 * Get user settings
 */
export async function getUserSettings(userId: string) {
  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) throw error;
  return data as Settings;
}

/**
 * Update user settings
 */
export async function updateUserSettings(userId: string, updates: SettingsUpdate) {
  const { data, error } = await supabase
    .from('settings')
    .update(updates)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return data as Settings;
}

/**
 * Update theme preference
 */
export async function updateTheme(userId: string, theme: 'auto' | 'light' | 'dark') {
  return updateUserSettings(userId, { theme });
}

/**
 * Update language preference
 */
export async function updateLanguage(userId: string, language: string) {
  return updateUserSettings(userId, { language });
}

/**
 * Update currency preference
 */
export async function updateCurrency(userId: string, currency: string) {
  return updateUserSettings(userId, { currency });
}

/**
 * Update notification preferences
 */
export async function updateNotifications(
  userId: string,
  email: boolean,
  push: boolean
) {
  return updateUserSettings(userId, {
    notification_email: email,
    notification_push: push,
  });
}
