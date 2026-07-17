"use client";

import { ReactNode, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  FinanzasSidebar,
  FinanzasSidebarItem,
  Topbar,
} from "@/features/finanzas/components";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { useAuth } from "@/contexts";

interface FinanzasLayoutProps {
  children: ReactNode;
}

const mainNavItems = [
  { label: "Dashboard",     href: "/finanzas/dashboard",     icon: iconsMap.dashboard },
  { label: "Cuentas",       href: "/finanzas/cuentas",       icon: iconsMap.finance   },
  { label: "Transacciones", href: "/finanzas/transacciones", icon: iconsMap.transfer  },
  { label: "Presupuesto",   href: "/finanzas/presupuesto",   icon: iconsMap.budget    },
  { label: "Ahorros",       href: "/finanzas/ahorros",       icon: iconsMap.savings   },
];

function LayoutContent({ children, isOpen }: { children: ReactNode; isOpen: boolean }) {
  return (
    <div className={`flex-1 transition-all duration-300 ${isOpen ? "pl-56" : "pl-20"}`}>
      <div className="fixed top-0 right-0 left-0 z-30">
        <Topbar />
      </div>
      <div className="pt-16 min-h-screen bg-zinc-950">
        <div className="w-full max-w-7xl mx-auto space-y-4 p-6">{children}</div>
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
  const [avatarMenuOpen,  setAvatarMenuOpen]  = useState(false);

  const handleLogout = () => { setLogoutModalOpen(false); logout(); router.push("/login"); };

  const normalizedPath = useMemo(() => {
    if (!pathname) return "";
    if (pathname === "/finanzas") return "/finanzas/dashboard";
    return pathname.replace(/\/$/, "");
  }, [pathname]);

  const avatarLetter = user?.email?.[0].toUpperCase() ?? "U";
  const isAdmin      = !!process.env.NEXT_PUBLIC_ADMIN_EMAIL &&
    user?.email?.toLowerCase() === process.env.NEXT_PUBLIC_ADMIN_EMAIL.toLowerCase();

  return (
    <main className="flex bg-zinc-950 min-h-screen">

      <FinanzasSidebar
        title="nido"
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        chevronLeftIcon={iconsMap.chevronLeft}
        chevronRightIcon={iconsMap.chevronRight}
        footer={
          <div className="border-t border-zinc-800/60 px-2 py-2 space-y-0.5">

            {/* Distribuidor */}
            <FinanzasSidebarItem
              icon={iconsMap.distribuidor}
              label="Distribuidor"
              href="/finanzas/distribuidor"
              isActive={normalizedPath === "/finanzas/distribuidor"}
              isCollapsed={!sidebarOpen}
            />

            {/* Configuración */}
            <FinanzasSidebarItem
              icon={iconsMap.settings}
              label="Configuración"
              href="/finanzas/configuracion"
              isActive={normalizedPath === "/finanzas/configuracion"}
              isCollapsed={!sidebarOpen}
            />

            {/* Hogares — admin only */}
            {isAdmin && (
              <FinanzasSidebarItem
                icon="lucide:shield-check"
                label="Hogares"
                href="/admin"
                isActive={normalizedPath === "/admin"}
                isCollapsed={!sidebarOpen}
              />
            )}

            <div className="border-t border-zinc-800/40 mx-1 my-1" />

            {/* Avatar — pl-[18px] keeps centre at 40 px (= w-20/2) in both open & collapsed states */}
            <div className="relative">
              {avatarMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setAvatarMenuOpen(false)}
                  />
                  <div className="absolute bottom-full left-0 mb-1 z-50 min-w-45 bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl overflow-hidden">
                    <div className="px-3 py-2 border-b border-zinc-800/60">
                      <p className="text-xs font-medium text-zinc-300 truncate">{user?.email}</p>
                    </div>
                    <button
                      onClick={() => { setAvatarMenuOpen(false); setLogoutModalOpen(true); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
                    >
                      <Icon name="lucide:log-out" size={13} className="shrink-0 text-zinc-500" />
                      Cerrar sesión
                    </button>
                  </div>
                </>
              )}
              <button
                onClick={() => setAvatarMenuOpen(p => !p)}
                className="flex items-center w-full rounded-lg py-2 pl-4.5 pr-3 cursor-pointer hover:bg-zinc-800/50 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-lime-400/10 border border-lime-400/20 flex items-center justify-center shrink-0">
                  <span className="text-[11px] font-bold text-lime-400">{avatarLetter}</span>
                </div>
                <div className={`min-w-0 transition-all duration-200 overflow-hidden ${sidebarOpen ? "opacity-100 flex-1 ml-3" : "opacity-0 w-0"}`}>
                  <p className="text-xs text-zinc-400 truncate">{user?.email}</p>
                </div>
              </button>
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
      </FinanzasSidebar>

      <LayoutContent isOpen={sidebarOpen}>{children}</LayoutContent>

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
  );
}
