"use client";

import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

interface SidebarItemProps {
  icon: string;
  label: string;
  isCollapsed?: boolean; // Opcional porque lo inyecta Sidebar
  onClick?: () => void;
  isActive?: boolean;
}

export function SidebarItem({
  icon,
  label,
  isCollapsed = false, // Por defecto abierto
  onClick,
  isActive = false,
}: SidebarItemProps) {
  return (
    <li
      onClick={onClick}
      className={cn(
        "relative flex items-center p-3 rounded-lg cursor-pointer transition-colors duration-200",
        "hover:bg-gray-800",
        isActive && "bg-esmerald-700/10"
      )}
    >
      {/* Icono - siempre visible */}
      <div className="w-5 h-5 flex items-center justify-center shrink-0">
        <Icon name={icon} size={20} className="text-white" />
      </div>

      {/* Texto - solo visible cuando está abierto */}
      <span
        className={cn(
          "text-white text-sm font-medium whitespace-nowrap transition-all duration-200 overflow-hidden",
          isCollapsed ? "opacity-0 w-0" : "opacity-100 w-auto ml-3"
        )}
      >
        {label}
      </span>
    </li>
  );
}
