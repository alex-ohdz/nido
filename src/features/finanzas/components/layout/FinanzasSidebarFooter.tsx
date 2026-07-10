"use client";

import { cn } from "@/lib/utils";

interface FinanzasSidebarFooterProps {
  avatar: string;
  email: string;
  isCollapsed?: boolean;
}

export function FinanzasSidebarFooter({
  avatar, email, isCollapsed = false,
}: FinanzasSidebarFooterProps) {
  return (
    <div className={cn(
      "flex items-center py-2.5 gap-3 transition-all duration-200",
      isCollapsed ? "justify-center px-0" : "pl-6 pr-3"
    )}>
      <div className="w-7 h-7 rounded-full bg-lime-400/10 border border-lime-400/20 flex items-center justify-center shrink-0">
        <span className="text-[11px] font-bold text-lime-400">{avatar}</span>
      </div>
      <div className={cn(
        "min-w-0 transition-all duration-200 overflow-hidden",
        !isCollapsed ? "opacity-100 flex-1" : "opacity-0 w-0"
      )}>
        <p className="text-xs text-zinc-400 truncate">{email}</p>
      </div>
    </div>
  );
}
