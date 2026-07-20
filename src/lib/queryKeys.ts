// Centralized query key factories.
// Changing a key slug here fixes every hook that imports it.
// Partial keys (e.g. ["goals", uid]) match all variants in invalidateQueries.

export const qk = {
  monthSummary:   (uid: string, month: string) => ["monthSummary",   uid, month] as const,
  yearlySummary:  (uid: string, year: number)  => ["yearlySummary",  uid, year]  as const,
  goals:          (uid: string)                => ["goals",           uid]        as const,
  accountsActive: (uid: string)                => ["accountsActive",  uid]        as const,
  accounts:       (uid: string)                => ["accounts",        uid]        as const,
  categories:     (uid: string)                => ["categories",      uid]        as const,
  persons:        (uid: string)                => ["persons",         uid]        as const,
  repartoRatios:  (uid: string)                => ["repartoRatios",   uid]        as const,
  ultimaDistribucion: (uid: string)            => ["ultimaDistribucion", uid]     as const,
  recentTransactions: (uid: string, limit: number) => ["recentTransactions", uid, limit] as const,
  transactionsPage:  (uid: string, filters: unknown, page: number, pageSize: number) =>
    ["transactionsPage", uid, filters, page, pageSize] as const,
  transactionsStats: (uid: string, filters: unknown) => ["transactionsStats", uid, filters] as const,
  budgets:        (uid: string, month: string) => ["budgets",         uid, month] as const,
};
