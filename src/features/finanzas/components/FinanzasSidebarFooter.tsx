"use client";

import { cn } from "@/lib/utils";

interface FinanzasSidebarFooterProps {
  avatar: string;
  name: string;
  email: string;
  isCollapsed?: boolean;
}

export function FinanzasSidebarFooter({
  avatar,
  name,
  email,
  isCollapsed = false,
}: FinanzasSidebarFooterProps) {
  return (
    <div className="border-t border-slate-200 dark:border-gray-800">
      {/* User Info */}
      <div
        className={cn(
          "relative flex items-center p-4 w-full",
          !isCollapsed && "justify-start"
        )}
      >
        {/* Avatar - siempre visible */}
        <div className="w-10 h-10 ml-1 rounded-full text-white text-center flex items-center justify-center bg-amber-600 dark:bg-amber-600 shrink-0">
          <p className="text-white font-semibold">{avatar}</p>
        </div>

        {/* Información del usuario - solo visible cuando está abierto */}
        <div
          className={cn(
            "transition-all duration-200 overflow-hidden flex-1",
            !isCollapsed ? "opacity-100 w-auto ml-3" : "opacity-0 w-0"
          )}
        >
          <p className="text-slate-900 dark:text-white font-medium whitespace-nowrap text-left">
            {name}
          </p>
          <p className="text-slate-600 dark:text-gray-400 text-xs whitespace-nowrap text-left">
            {email}
          </p>
        </div>
      </div>
    </div>
  );
}
