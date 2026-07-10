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
  // pl-6 (24px) + nav px-2 (8px) = 32px → icon centre = 40px = w-20/2
  const itemClasses = cn(
    "flex items-center w-full rounded-lg py-2 pl-6 pr-3 cursor-pointer transition-all duration-150",
    isActive ? "bg-zinc-800/70" : "hover:bg-zinc-800/50"
  );

  const content = (
    <>
      <Icon
        name={icon}
        size={15}
        className={cn(
          "shrink-0 transition-colors duration-150",
          isActive ? "text-lime-400" : "text-zinc-500"
        )}
      />
      <span className={cn(
        "text-[13px] font-medium whitespace-nowrap transition-all duration-200 overflow-hidden",
        isActive ? "text-lime-400" : "text-zinc-400",
        isCollapsed ? "opacity-0 w-0" : "opacity-100 ml-3"
      )}>
        {label}
      </span>
    </>
  );

  return (
    <li>
      {href ? (
        <Link href={href} onClick={onClick} className={itemClasses}>{content}</Link>
      ) : (
        <div onClick={onClick} className={itemClasses}>{content}</div>
      )}
    </li>
  );
}
