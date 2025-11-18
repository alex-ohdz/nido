import { iconsMap } from "@/lib";
import type {
  AccountSummary,
  BudgetCategory,
  FinanceDashboardData,
  FinanceStat,
  FinanceTransaction,
  GoalSummary,
} from "../types";

export const financeSummaryStats: FinanceStat[] = [
  {
    id: "balance",
    label: "Balance actual",
    value: "$42,580.25",
    sublabel: "Disponible en todas las cuentas",
    icon: iconsMap.finance,
    iconColor: "bg-emerald-100 text-emerald-600",
    trend: {
      value: "+8.2%",
      isPositive: true,
      label: "vs. mes anterior",
    },
  },
  {
    id: "income",
    label: "Ingresos del mes",
    value: "$12,400.00",
    sublabel: "Nómina y proyectos",
    icon: iconsMap.income,
    iconColor: "bg-blue-100 text-blue-600",
    trend: {
      value: "+4.1%",
      isPositive: true,
      label: "últimos 30 días",
    },
  },
  {
    id: "expense",
    label: "Gastos controlados",
    value: "$8,150.00",
    sublabel: "Incluye servicios y suscripciones",
    icon: iconsMap.expense,
    iconColor: "bg-rose-100 text-rose-600",
    trend: {
      value: "-2.4%",
      isPositive: true,
      label: "respecto al presupuesto",
    },
  },
  {
    id: "savings",
    label: "Ahorro automático",
    value: "$1,200.00",
    sublabel: "Enviado este mes",
    icon: iconsMap.savings,
    iconColor: "bg-amber-100 text-amber-600",
    trend: {
      value: "+18.0%",
      isPositive: true,
      label: "objetivo trimestral",
    },
  },
];

export const financeAccounts: AccountSummary[] = [
  {
    id: "bbva",
    name: "Cuenta principal",
    institution: "BBVA Digital",
    balance: "$18,920.00",
    type: "Ahorro",
    icon: iconsMap.bank,
    accentColor: "bg-gradient-to-br from-emerald-500 to-emerald-600",
    trend: {
      value: "+$820",
      isPositive: true,
      label: "últimos 30 días",
    },
  },
  {
    id: "amex",
    name: "Tarjeta Platino",
    institution: "American Express",
    balance: "$5,430.00",
    type: "Crédito",
    icon: iconsMap.creditCard,
    accentColor: "bg-gradient-to-br from-slate-900 to-slate-700",
    trend: {
      value: "-$210",
      isPositive: true,
      label: "pagado esta semana",
    },
  },
  {
    id: "wise",
    name: "Cuenta en dólares",
    institution: "Wise Borderless",
    balance: "$9,780.25",
    type: "Multidivisa",
    icon: iconsMap.coins,
    accentColor: "bg-gradient-to-br from-sky-500 to-cyan-400",
    trend: {
      value: "+$120",
      isPositive: true,
      label: "tipo de cambio",
    },
  },
  {
    id: "cash",
    name: "Fondo rápido",
    institution: "Caja chica",
    balance: "$2,150.00",
    type: "Disponible",
    icon: iconsMap.receipt,
    accentColor: "bg-gradient-to-br from-purple-500 to-indigo-500",
    trend: {
      value: "+$50",
      isPositive: true,
      label: "último depósito",
    },
  },
];

export const financeBudgets: BudgetCategory[] = [
  {
    id: "house",
    name: "Hogar y servicios",
    spent: 845,
    limit: 1200,
    barColor: "from-emerald-500 to-emerald-300",
    trend: {
      value: "-12%",
      isPositive: true,
      label: "vs. promedio",
    },
  },
  {
    id: "food",
    name: "Restaurantes y cafés",
    spent: 420,
    limit: 650,
    barColor: "from-amber-500 to-orange-400",
    trend: {
      value: "+5%",
      isPositive: false,
      label: "últimas 2 semanas",
    },
  },
  {
    id: "mobility",
    name: "Movilidad y transporte",
    spent: 310,
    limit: 500,
    barColor: "from-blue-500 to-sky-400",
    trend: {
      value: "-3%",
      isPositive: true,
      label: "optimizado",
    },
  },
  {
    id: "subscriptions",
    name: "Apps y suscripciones",
    spent: 140,
    limit: 300,
    barColor: "from-purple-500 to-fuchsia-400",
    trend: {
      value: "-8%",
      isPositive: true,
      label: "revisión mensual",
    },
  },
];

export const financeGoals: GoalSummary[] = [
  {
    id: "emergency",
    name: "Fondo de emergencia",
    description: "3 meses de gastos fijos",
    saved: 4200,
    target: 6000,
    dueDate: "Octubre 2025",
    priority: "Alta",
    accent: "from-emerald-500 to-emerald-600",
  },
  {
    id: "trip",
    name: "Viaje a Japón",
    description: "Invierno 2025",
    saved: 2850,
    target: 4500,
    dueDate: "Enero 2025",
    priority: "Media",
    accent: "from-sky-500 to-indigo-500",
  },
  {
    id: "home",
    name: "Renovación del estudio",
    description: "Tecnología y mobiliario",
    saved: 900,
    target: 2000,
    dueDate: "Marzo 2025",
    priority: "Baja",
    accent: "from-amber-500 to-orange-500",
  },
];

export const financeTransactions: FinanceTransaction[] = [
  {
    id: "TX-9812",
    description: "Pago de renta",
    amount: -850,
    date: "12 Ene 2025",
    category: "Hogar",
    method: "Transferencia SPEI",
    type: "expense",
    status: "Completado",
  },
  {
    id: "TX-9813",
    description: "Consultoría UX",
    amount: 2400,
    date: "10 Ene 2025",
    category: "Ingresos",
    method: "Factura 2041",
    type: "income",
    status: "Completado",
  },
  {
    id: "TX-9814",
    description: "Spotify + iCloud",
    amount: -24,
    date: "09 Ene 2025",
    category: "Suscripciones",
    method: "Tarjeta Platino",
    type: "expense",
    status: "Completado",
  },
  {
    id: "TX-9815",
    description: "Gasolina",
    amount: -62,
    date: "08 Ene 2025",
    category: "Movilidad",
    method: "Tarjeta Platino",
    type: "expense",
    status: "Pendiente",
  },
  {
    id: "TX-9816",
    description: "Transferencia ahorro",
    amount: -300,
    date: "05 Ene 2025",
    category: "Ahorro",
    method: "Automática",
    type: "expense",
    status: "Completado",
  },
];

export const financeDashboardData: FinanceDashboardData = {
  stats: financeSummaryStats,
  accounts: financeAccounts,
  budgets: financeBudgets,
  goals: financeGoals,
  transactions: financeTransactions,
};
