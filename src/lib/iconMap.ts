// Claves de negocio -> nombre real de Iconify
// Combina Lucide y Font Awesome Solid (fa-solid)
export const iconsMap = {
  // navegación / estructura
  home: "lucide:home",
  dashboard: "lucide:layout-dashboard",
  settings: "lucide:settings",
  user: "fa-solid:user",
  calendar: "fa-solid:calendar-days",
  cinema: "fa-solid:film",
  finance: "lucide:wallet",
  distribuidor: "lucide:split-square-horizontal",
  family: "fa-solid:people-group",
  percent: "lucide:percent",

  // finanzas
  savings: "lucide:piggy-bank",
  income: "fa-solid:money-bill-wave",
  expense: "fa-solid:money-bill-trend-up", // o "fa-solid:money-bill-transfer"
  goal: "lucide:target",
  budget: "lucide:calculator",
  transfer: "lucide:swap-horizontal", // si prefieres FA: "fa-solid:right-left"

  // acciones comunes
  refresh: "lucide:rotate-cw",
  add: "lucide:plus",
  edit: "lucide:pencil",
  delete: "fa-solid:trash-can",
  search: "lucide:search",
  chevronRight: "lucide:chevron-right",
  arrowLeft: "lucide:arrow-left",

  // estado / feedback
  success: "fa-solid:circle-check",
  warning: "fa-solid:triangle-exclamation",
  error: "fa-solid:circle-exclamation",
  info: "fa-solid:circle-info",
} as const;

export type IconKey = keyof typeof iconsMap;
export type IconName = (typeof iconsMap)[IconKey];

// Getter tipado (evitas strings sueltas fuera de aquí)
export const iconName = (key: IconKey) => iconsMap[key];

// (Opcional) type guard por si recibes strings dinámicas externas
export function isIconKey(key: string): key is IconKey {
  return key in iconsMap;
}
