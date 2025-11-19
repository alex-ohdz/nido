"use client";
import {
  FinanzasSidebar,
  FinanzasSidebarItem,
  FinanzasSidebarFooter,
  Topbar,
  FinanceSummary,
  AccountsOverview,
  BudgetProgressList,
  GoalsOverview,
  RecentTransactions,
} from "@/features/finanzas";
import {
  financeAccounts,
  financeBudgets,
  financeGoals,
  financeSummaryStats,
  financeTransactions,
} from "@/features/finanzas/data";
import { iconsMap } from "@/lib";

export default function FinanzasPage() {
  return (
    <main className="flex bg-slate-100 dark:bg-slate-900 min-h-screen">
      <FinanzasSidebar
        title="Finanzas"
        chevronLeftIcon={iconsMap.chevronLeft}
        chevronRightIcon={iconsMap.chevronRight}
        footer={
          <FinanzasSidebarFooter
            avatar="AO"
            name="Alejandro Oramas"
            email="alejandro@email.com"
          />
        }
      >
        <FinanzasSidebarItem
          icon={iconsMap.dashboard}
          label="Dashboard"
          isActive={true}
        />
        <FinanzasSidebarItem icon={iconsMap.finance} label="Cuentas" />
        <FinanzasSidebarItem icon={iconsMap.transfer} label="Transacciones" />
        <FinanzasSidebarItem icon={iconsMap.budget} label="Presupuesto" />
        <FinanzasSidebarItem icon={iconsMap.savings} label="Ahorros" />
        <FinanzasSidebarItem icon={iconsMap.settings} label="Configuración" />
      </FinanzasSidebar>
      <div className="w-full">
        <Topbar />

        {/* Área de contenido principal */}
        <div className="flex-1 space-y-6 p-6">
          {/* <Account /> */}
          <div className="bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm">
            <p className="text-slate-600 dark:text-slate-300 text-center">
              Área de contenido principal
            </p>
          </div>

          <FinanceSummary stats={financeSummaryStats} />

          <div className="grid gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              <AccountsOverview accounts={financeAccounts} />
              <BudgetProgressList budgets={financeBudgets} />
            </div>
            <GoalsOverview goals={financeGoals} />
          </div>

          <RecentTransactions transactions={financeTransactions} />
        </div>
      </div>
    </main>
  );
}
