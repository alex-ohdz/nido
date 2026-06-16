"use client";

import Link from "next/link";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/utils";

interface FinanzasSidebarItemProps {
  icon: string;
  label: string;
  href?: string;
  isCollapsed?: boolean;
  onClick?: () => void;
  isActive?: boolean;
}

export function FinanzasSidebarItem({
  icon, label, href, isCollapsed = false, onClick, isActive = false,
}: FinanzasSidebarItemProps) {
  const content = (
    <>
      <div className="w-5 h-5 flex items-center justify-center shrink-0">
        <Icon
          name={icon}
          size={16}
          className={cn(
            "transition-colors duration-150",
            isActive ? "text-lime-400" : "text-zinc-500"
          )}
        />
      </div>
      <span className={cn(
        "text-[13px] font-medium whitespace-nowrap transition-all duration-200 overflow-hidden",
        isActive ? "text-lime-400" : "text-zinc-400",
        isCollapsed ? "opacity-0 w-0" : "opacity-100 ml-3"
      )}>
        {label}
      </span>
    </>
  );

  const itemClasses = cn(
    "relative flex items-center py-2.5 px-3 rounded-lg cursor-pointer transition-all duration-150",
    isActive ? "bg-lime-400/10" : "hover:bg-zinc-800/50"
  );

  return (
    <li className="relative">
      {isActive && (
        <span className="absolute left-0 top-2 bottom-2 w-0.5 bg-lime-400 rounded-r-full" />
      )}
      {href ? (
        <Link href={href} onClick={onClick} className={itemClasses}>{content}</Link>
      ) : (
        <div onClick={onClick} className={itemClasses}>{content}</div>
      )}
    </li>
  );
}
