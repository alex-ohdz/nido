import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const _eurFmt = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
})

const _eurFmtFull = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
})

export const fmtEUR     = (v: number) => _eurFmt.format(v)
export const fmtEURFull = (v: number) => _eurFmtFull.format(v)

export function fmtLocalDate(
  dateStr: string,
  opts: Intl.DateTimeFormatOptions,
): string {
  const [y, mo, d] = dateStr.split("-").map(Number)
  return new Date(y, mo - 1, d).toLocaleDateString("es-ES", opts)
}
