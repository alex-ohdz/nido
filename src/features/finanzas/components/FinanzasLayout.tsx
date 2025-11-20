"use client";

import { ReactNode, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import {
  FinanzasSidebar,
  FinanzasSidebarFooter,
  FinanzasSidebarItem,
  Topbar,
  useSidebar,
  SidebarProvider,
} from "@/features/finanzas";
import { iconsMap } from "@/lib";

interface FinanzasLayoutProps {
  children: ReactNode;
}

const navItems = [
  { label: "Dashboard", href: "/finanzas/dashboard", icon: iconsMap.dashboard },
  { label: "Cuentas", href: "/finanzas/cuentas", icon: iconsMap.finance },
  {
    label: "Transacciones",
    href: "/finanzas/transacciones",
    icon: iconsMap.transfer,
  },
  {
    label: "Presupuesto",
    href: "/finanzas/presupuesto",
    icon: iconsMap.budget,
  },
  { label: "Ahorros", href: "/finanzas/ahorros", icon: iconsMap.savings },
  {
    label: "Configuración",
    href: "/finanzas/configuracion",
    icon: iconsMap.settings,
  },
];

function LayoutContent({
  children,
  normalizedPath,
}: {
  children: ReactNode;
  normalizedPath: string;
}) {
  const { isOpen } = useSidebar();

  return (
    <div
      className={`flex-1 transition-all duration-300 ${
        isOpen ? "pl-56" : "pl-20"
      }`}
    >
      <div className="fixed top-0 right-0 left-0 z-30">
        <Topbar isOpen={isOpen} />
      </div>
      <div className="pt-16">
        <div className="space-y-6 p-6">{children}</div>
      </div>
    </div>
  );
}

export function FinanzasLayout({ children }: FinanzasLayoutProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const normalizedPath = useMemo(() => {
    if (!pathname) return "";
    if (pathname === "/finanzas") return "/finanzas/dashboard";
    return pathname.replace(/\/$/, "");
  }, [pathname]);

  return (
    <SidebarProvider value={{ isOpen: sidebarOpen, setIsOpen: setSidebarOpen }}>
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

        <LayoutContent normalizedPath={normalizedPath}>{children}</LayoutContent>
      </main>
    </SidebarProvider>
  );
}
