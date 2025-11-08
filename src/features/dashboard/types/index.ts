export interface DashboardCard {
  title: string;
  value: string;
  icon: string;
}

export interface DashboardData {
  cards: DashboardCard[];
}
