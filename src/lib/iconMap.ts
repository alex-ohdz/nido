// Claves de negocio -> nombre real de Iconify
// Combina Lucide y Font Awesome Solid (fa-solid)
export const iconsMap = {
  // navegación / estructura
  home: "fa-solid:home",
  settings: "lucide:settings",
  user: "fa-solid:user",
  calendar: "fa-solid:calendar-days",
  cinema: "fa-solid:film",
  finance: "lucide:wallet",
  distribuidor: "lucide:split-square-horizontal",
  family: "fa-solid:people-group",
  percent: "lucide:percent",
  profile: "lucide:circle-user-round",
  bank: "fa-solid:building-columns",
  creditCard: "lucide:credit-card",

  // finanzas
  savings: "lucide:piggy-bank",
  income: "fa-solid:money-bill-wave",
  expense: "fa-solid:money-bill-trend-up",
  dashboard: "radix-icons:dashboard",
  goal: "lucide:target",
  budget: "lucide:wallet",
  transfer: "lucide:arrow-right-left",
  pieChart: "lucide:pie-chart",
  trendUp: "lucide:trending-up",
  trendDown: "lucide:trending-down",
  coins: "fa-solid:coins",
  receipt: "lucide:receipt",
  calendarCheck: "lucide:calendar-check",
  handCoins: "lucide:hand-coins",
  trendingUp: "lucide:trending-up",
  trendingDown: "lucide:trending-down",

  // categorías de gastos
  food: "lucide:utensils",
  transport: "lucide:car",
  entertainment: "lucide:gamepad-2",
  utilities: "lucide:zap",
  health: "lucide:heart-pulse",
  education: "lucide:graduation-cap",
  shopping: "lucide:shopping-bag",
  other: "lucide:more-horizontal",
  briefcase: "lucide:briefcase",
  lineChart: "lucide:line-chart",

  // acciones comunes
  refresh: "lucide:rotate-cw",
  add: "lucide:plus",
  remove: "lucide:minus",
  edit: "lucide:pencil",
  delete: "lucide:trash-2",
  search: "lucide:search",
  close: "lucide:x",
  download: "lucide:download",
  copy: "lucide:copy",
  chevronRight: "lucide:chevron-right",
  chevronLeft: "lucide:chevron-left",
  arrowLeft: "lucide:arrow-left",
  arrowLeftRight: "lucide:arrow-left-right",
  repeat: "lucide:repeat",

  // estado / feedback
  success: "fa-solid:circle-check",
  warning: "fa-solid:triangle-exclamation",
  error: "fa-solid:circle-exclamation",
  info: "fa-solid:circle-info",
  alertCircle: "lucide:alert-circle",
  alertTriangle: "lucide:alert-triangle",
  checkCircle: "lucide:check-circle-2",
  circle: "lucide:circle",
  trash: "lucide:trash-2",
} as const;

export type IconKey = keyof typeof iconsMap;
export type IconName = (typeof iconsMap)[IconKey];

// Getter tipado (evitas strings sueltas fuera de aquí)
export const iconName = (key: IconKey) => iconsMap[key];

// (Opcional) type guard por si recibes strings dinámicas externas
export function isIconKey(key: string): key is IconKey {
  return key in iconsMap;
}
