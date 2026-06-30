import { cache } from 'react';

import { iconsMap } from '@/lib';
import type { DashboardData } from '../types';

export const DASHBOARD_CACHE_TAG = 'dashboard';

// cache() deduplicates calls within a single server render pass — multiple
// components requesting the same data share one fetch result per request.
export const getDashboardData = cache(async (): Promise<DashboardData> => {
  // In production:
  // const response = await fetch('/api/dashboard', { next: { tags: [DASHBOARD_CACHE_TAG] } });
  // return response.json();

  return {
    cards: [
      { title: 'Ingresos', value: '€ 2.500', icon: iconsMap.income },
      { title: 'Gastos', value: '€ 1.300', icon: iconsMap.expense },
      { title: 'Ahorro', value: '€ 1.200', icon: iconsMap.savings },
      { title: 'Objetivos', value: '3 activos', icon: iconsMap.goal },
    ],
  };
});
