'use server';

import { revalidateTag } from 'next/cache';

import { DASHBOARD_CACHE_TAG } from './getDashboardData';

export async function revalidateDashboard() {
  revalidateTag(DASHBOARD_CACHE_TAG, 'default');
}
