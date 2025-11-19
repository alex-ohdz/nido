"use client";

import { ReactNode, useMemo } from "react";
import { usePathname } from "next/navigation";
import {
  FinanzasSidebar,
  FinanzasSidebarFooter,
  FinanzasSidebarItem,
  Topbar,
} from "@/features/finanzas";
import { iconsMap } from "@/lib";

interface FinanzasLayoutProps {
  children: ReactNode;
}

const navItems = [
  { label: "Dashboard", href: "/finanzas/dashboard", icon: iconsMap.dashboard },
  { label: "Cuentas", href: "/finanzas/cuentas", icon: iconsMap.finance },
  { label: "Transacciones", href: "/finanzas/transacciones", icon: iconsMap.transfer },
  { label: "Presupuesto", href: "/finanzas/presupuesto", icon: iconsMap.budget },
  { label: "Ahorros", href: "/finanzas/ahorros", icon: iconsMap.savings },
  { label: "Configuración", href: "/finanzas/configuracion", icon: iconsMap.settings },
];

export function FinanzasLayout({ children }: FinanzasLayoutProps) {
  const pathname = usePathname();

  const normalizedPath = useMemo(() => {
    if (!pathname) return "";
    if (pathname === "/finanzas") return "/finanzas/dashboard";
    return pathname.replace(/\/$/, "");
  }, [pathname]);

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
        {navItems.map((item) => (
          <FinanzasSidebarItem
            key={item.href}
            icon={item.icon}
            label={item.label}
            href={item.href}
            isActive={normalizedPath === item.href}
          />
        ))}
      </FinanzasSidebar>

      <div className="w-full">
        <Topbar />
        <div className="flex-1 space-y-6 p-6">{children}</div>
      </div>
    </main>
  );
}
