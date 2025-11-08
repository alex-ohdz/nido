/**
 * Format a number as currency
 */
export function formatCurrency(amount: number, currency: string = '€'): string {
  return `${currency} ${amount.toLocaleString('es-ES')}`;
}

/**
 * Format a date to a readable string
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}
