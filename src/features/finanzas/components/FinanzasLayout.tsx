"use client";

import { ReactNode, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  FinanzasSidebar,
  FinanzasSidebarItem,
  FinanzasSidebarFooter,
  Topbar,
  useSidebar,
  SidebarProvider,
} from "@/features/finanzas";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { useAuth } from "@/contexts";

interface FinanzasLayoutProps {
  children: ReactNode;
}

function NavDivider({ isCollapsed }: { isCollapsed?: boolean }) {
  return (
    <li className={`my-2 border-t border-zinc-800/40 ${isCollapsed ? "mx-1" : "mx-0"}`} />
  );
}

const mainNavItems = [
  { label: "Dashboard",     href: "/finanzas/dashboard",     icon: iconsMap.dashboard },
  { label: "Cuentas",       href: "/finanzas/cuentas",       icon: iconsMap.finance   },
  { label: "Transacciones", href: "/finanzas/transacciones", icon: iconsMap.transfer  },
  { label: "Presupuesto",   href: "/finanzas/presupuesto",   icon: iconsMap.budget    },
  { label: "Ahorros",       href: "/finanzas/ahorros",       icon: iconsMap.savings   },
];

const secondaryNavItems = [
  { label: "Configuración", href: "/finanzas/configuracion", icon: iconsMap.settings  },
];

function LayoutContent({ children }: { children: ReactNode }) {
  const { isOpen } = useSidebar();
  return (
    <div className={`flex-1 transition-all duration-300 ${isOpen ? "pl-56" : "pl-20"}`}>
      <div className="fixed top-0 right-0 left-0 z-30">
        <Topbar />
      </div>
      <div className="pt-16 min-h-screen bg-zinc-950">
        <div className="space-y-4 p-6">{children}</div>
      </div>
    </div>
  );
}

export function FinanzasLayout({ children }: FinanzasLayoutProps) {
  const pathname  = usePathname();
  const router    = useRouter();
  const { logout, user } = useAuth();
  const [sidebarOpen,     setSidebarOpen]     = useState(true);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const handleLogout = () => { setLogoutModalOpen(false); logout(); router.push("/login"); };

  const normalizedPath = useMemo(() => {
    if (!pathname) return "";
    if (pathname === "/finanzas") return "/finanzas/dashboard";
    return pathname.replace(/\/$/, "");
  }, [pathname]);

  const avatarLetter = user?.email?.[0].toUpperCase() ?? "U";

  return (
    <SidebarProvider value={{ isOpen: sidebarOpen, setIsOpen: setSidebarOpen }}>
      <main className="flex bg-zinc-950 min-h-screen">

        <FinanzasSidebar
          title="nido"
          chevronLeftIcon={iconsMap.chevronLeft}
          chevronRightIcon={iconsMap.chevronRight}
          footer={
            <div className="border-t border-zinc-800/60 px-3 py-2 space-y-0.5">
              <FinanzasSidebarFooter
                avatar={avatarLetter}
                email={user?.email ?? ""}
                isCollapsed={!sidebarOpen}
              />
              <div
                onClick={() => setLogoutModalOpen(true)}
                className="flex items-center py-2.5 px-3 rounded-lg cursor-pointer hover:bg-zinc-800/50 transition-colors"
              >
                <div className="w-5 h-5 flex items-center justify-center shrink-0">
                  <Icon name={iconsMap.arrowLeft} size={15} className="text-zinc-500" />
                </div>
                <span className={`text-[13px] font-medium text-zinc-400 whitespace-nowrap transition-all duration-200 overflow-hidden ${sidebarOpen ? "opacity-100 ml-3" : "opacity-0 w-0"}`}>
                  Cerrar sesión
                </span>
              </div>
            </div>
          }
        >
          {mainNavItems.map((item) => (
            <FinanzasSidebarItem
              key={item.href}
              icon={item.icon}
              label={item.label}
              href={item.href}
              isActive={normalizedPath === item.href}
            />
          ))}

          <NavDivider />

          {secondaryNavItems.map((item) => (
            <FinanzasSidebarItem
              key={item.href}
              icon={item.icon}
              label={item.label}
              href={item.href}
              isActive={normalizedPath === item.href}
            />
          ))}
        </FinanzasSidebar>

        <LayoutContent>{children}</LayoutContent>

        {/* Logout confirmation modal */}
        {logoutModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-xs mx-4 p-6">
              <h2 className="text-sm font-semibold text-zinc-100 mb-1">Cerrar sesión</h2>
              <p className="text-xs text-zinc-500 mb-5">¿Seguro que quieres salir de nido?</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setLogoutModalOpen(false)}
                  className="flex-1 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-sm rounded-lg hover:bg-zinc-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 px-4 py-2.5 bg-red-400/10 border border-red-400/20 text-red-400 text-sm font-semibold rounded-lg hover:bg-red-400/20 transition-colors"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </SidebarProvider>
  );
}
