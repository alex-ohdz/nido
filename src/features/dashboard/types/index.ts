import type { IconName } from '@/lib';

export interface DashboardCard {
  title: string;
  value: string;
  icon: IconName;
}

export interface DashboardData {
  cards: DashboardCard[];
}
