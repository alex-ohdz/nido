"use client";

import {
  useState, useCallback, ReactNode,
  cloneElement, isValidElement, Children,
} from "react";
import Link from "next/link";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/utils";

interface FinanzasSidebarProps {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  chevronLeftIcon: string;
  chevronRightIcon: string;
}

export function FinanzasSidebar({
  title, children, footer, isOpen,
  onToggle, chevronLeftIcon, chevronRightIcon,
}: FinanzasSidebarProps) {
  const [fullyOpen, setFullyOpen] = useState(isOpen);

  const toggleSidebar = useCallback(() => {
    if (isOpen) {
      setFullyOpen(false);
      setTimeout(() => onToggle(), 150);
    } else {
      onToggle();
      setTimeout(() => setFullyOpen(true), 150);
    }
  }, [isOpen, onToggle]);

  const renderChildren = () =>
    Children.map(children, (child) =>
      isValidElement(child) ? cloneElement(child, { isCollapsed: !fullyOpen } as never) : child
    );

  return (
    <div className={cn(
      "bg-zinc-950 flex flex-col border-r border-zinc-800/60 fixed left-0 top-0 h-screen z-40 transition-all duration-300",
      isOpen ? "w-56" : "w-20"
    )}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 h-16 shrink-0 border-b border-zinc-800/60">
        <Link
          href="/"
          className={cn(
            "flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all duration-150",
            "hover:bg-zinc-800 hover:text-zinc-100 group",
            !fullyOpen && "opacity-0 pointer-events-none"
          )}
        >
          <div className="w-5 h-5 bg-lime-400 rounded-md flex items-center justify-center shrink-0 group-hover:bg-lime-300 transition-colors">
            <Icon name="fa-solid:home" size={10} className="text-zinc-950" />
          </div>
          <span className="text-xs font-semibold text-zinc-300 tracking-widest uppercase group-hover:text-zinc-100 transition-colors">{title}</span>
        </Link>
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg hover:bg-zinc-800 transition-colors shrink-0"
        >
          <Icon
            name={isOpen ? chevronLeftIcon : chevronRightIcon}
            size={14}
            className="text-zinc-600 hover:text-zinc-300 transition-colors"
          />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 overflow-y-auto">
        <ul className="space-y-0.5">{renderChildren()}</ul>
      </nav>

      {/* Footer */}
      <div className="shrink-0">{footer}</div>
    </div>
  );
}
