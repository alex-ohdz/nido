import type { DashboardData } from '../types';

/**
 * Fetch dashboard data
 * In a real app, this would call your API endpoint
 */
export async function getDashboardData(): Promise<DashboardData> {
  // Example: const response = await fetch('/api/dashboard');
  // return response.json();
  
  // Mock data for now
  return {
    cards: [
      { title: 'Ingresos', value: '€ 2.500', icon: 'income' },
      { title: 'Gastos', value: '€ 1.300', icon: 'expense' },
      { title: 'Ahorro', value: '€ 1.200', icon: 'savings' },
      { title: 'Objetivos', value: '3 activos', icon: 'goal' },
    ],
  };
}
