"use client";

import { Icon } from "@/components/ui";
import { cn } from "@/lib/utils";

interface FinanzasSidebarItemProps {
  icon: string;
  label: string;
  isCollapsed?: boolean;
  onClick?: () => void;
  isActive?: boolean;
}

export function FinanzasSidebarItem({
  icon,
  label,
  isCollapsed = false,
  onClick,
  isActive = false,
}: FinanzasSidebarItemProps) {
  return (
    <li
      onClick={onClick}
      className={cn(
        "relative flex items-center p-3 rounded-lg cursor-pointer transition-colors duration-200",
        "hover:bg-slate-200 dark:hover:bg-sky-950/70",
        isActive && "bg-emerald-600 dark:bg-emerald-700 hover:bg-emerald-600 dark:hover:bg-emerald-700"
      )} 
    >
      {/* Icono - siempre visible */}
      <div className="w-5 h-5 flex items-center justify-center shrink-0">
        <Icon name={icon} size={20} className={cn(
          isActive ? "text-white" : "text-slate-700 dark:text-white"
        )} />
      </div>

      {/* Texto - solo visible cuando está abierto */}
      <span
        className={cn(
          "text-sm font-mono whitespace-nowrap transition-all duration-200 overflow-hidden",
          isActive ? "text-white" : "text-slate-700 dark:text-white",
          isCollapsed ? "opacity-0 w-0" : "opacity-100 w-auto ml-3"
        )}
      >
        {label}
      </span>
    </li>
  );
}
