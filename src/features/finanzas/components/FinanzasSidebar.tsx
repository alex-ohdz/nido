"use client";

import {
  useState, useCallback, ReactNode,
  cloneElement, isValidElement, Children,
  createContext, useContext,
} from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/utils";

interface SidebarContextType {
  isOpen: boolean;
  setIsOpen?: (value: boolean) => void;
}

const SidebarContext = createContext<SidebarContextType>({ isOpen: true });
export const useSidebar = () => useContext(SidebarContext);
export const SidebarProvider = SidebarContext.Provider;

interface FinanzasSidebarProps {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  defaultOpen?: boolean;
  chevronLeftIcon: string;
  chevronRightIcon: string;
}

export function FinanzasSidebar({
  title, children, footer, defaultOpen = true,
  chevronLeftIcon, chevronRightIcon,
}: FinanzasSidebarProps) {
  const { isOpen: contextOpen, setIsOpen } = useSidebar();
  const open = contextOpen ?? defaultOpen;
  const [fullyOpen, setFullyOpen] = useState(open);

  const toggleSidebar = useCallback(() => {
    if (open) {
      setFullyOpen(false);
      setTimeout(() => { if (setIsOpen) setIsOpen(false); }, 150);
    } else {
      if (setIsOpen) setIsOpen(true);
      setTimeout(() => setFullyOpen(true), 150);
    }
  }, [open, setIsOpen]);

  const renderChildren = () =>
    Children.map(children, (child) =>
      isValidElement(child) ? cloneElement(child, { isCollapsed: !fullyOpen } as never) : child
    );

  return (
    <div className={cn(
      "bg-zinc-950 flex flex-col border-r border-zinc-800/60 fixed left-0 top-0 h-screen z-40 transition-all duration-300",
      open ? "w-56" : "w-20"
    )}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 h-16 shrink-0 border-b border-zinc-800/60">
        <div className={cn(
          "flex items-center gap-2 transition-opacity duration-200 select-none",
          !fullyOpen && "opacity-0 pointer-events-none"
        )}>
          <span className="w-1.5 h-1.5 rounded-full bg-lime-400 shrink-0" />
          <span className="text-xs font-semibold text-zinc-200 tracking-widest uppercase">{title}</span>
        </div>
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg hover:bg-zinc-800 transition-colors shrink-0"
        >
          <Icon
            name={open ? chevronLeftIcon : chevronRightIcon}
            size={14}
            className="text-zinc-600 hover:text-zinc-300 transition-colors"
          />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto">
        <ul className="space-y-0.5">{renderChildren()}</ul>
      </nav>

      {/* Footer */}
      <div className="shrink-0">{footer}</div>
    </div>
  );
}
