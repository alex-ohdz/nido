"use client";

import {
  useState,
  useCallback,
  ReactNode,
  ReactElement,
  cloneElement,
  isValidElement,
  Children,
  createContext,
  useContext,
} from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/utils";

interface FinanzasSidebarProps {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  defaultOpen?: boolean;
  chevronLeftIcon: string;
  chevronRightIcon: string;
}

interface SidebarContextType {
  isOpen: boolean;
  setIsOpen?: (value: boolean) => void;
}

const SidebarContext = createContext<SidebarContextType>({ isOpen: true });

export const useSidebar = () => useContext(SidebarContext);
export const SidebarProvider = SidebarContext.Provider;

export function FinanzasSidebar({
  title,
  children,
  footer,
  defaultOpen = true,
  chevronLeftIcon,
  chevronRightIcon,
}: FinanzasSidebarProps) {
  const { isOpen: contextOpen, setIsOpen } = useSidebar();
  const open = contextOpen ?? defaultOpen;
  const [fullyOpen, setFullyOpen] = useState(open);

  const toggleSidebar = useCallback(() => {
    if (open) {
      // Cerrando el sidebar
      setFullyOpen(false);
      setTimeout(() => {
        if (setIsOpen) setIsOpen(false);
      }, 150);
    } else {
      // Abriendo el sidebar
      if (setIsOpen) setIsOpen(true);
      setTimeout(() => setFullyOpen(true), 150);
    }
  }, [open, setIsOpen]);

  // Clonar children para inyectar isCollapsed
  const renderChildren = () => {
    return Children.map(children, (child) => {
      if (isValidElement(child)) {
        return cloneElement(child as ReactElement<{ isCollapsed?: boolean }>, { isCollapsed: !fullyOpen });
      }
      return child;
    });
  };

  return (
    <div
      className={cn(
        "bg-slate-100 dark:bg-gray-950/70 flex flex-col transition-all duration-300 border-r border-slate-200 dark:border-gray-800 fixed left-0 top-0 h-screen z-40",
        open ? "w-56" : "w-20"
      )}
    >
        {/* Header con título y botones de toggle */}
        <div className="relative flex items-center p-4 border-b border-slate-200 dark:border-gray-800 h-16 shrink-0">
          <h1
            className={cn(
              "text-2xl font-bold text-slate-900 dark:text-white transition-opacity duration-200 absolute left-5 select-none",
              !fullyOpen && "opacity-0 pointer-events-none"
            )}
          >
            {title}
          </h1>

          <div className="absolute right-6">
            {/* ChevronLeft - visible cuando está abierto */}
            <Icon
              name={chevronLeftIcon}
              size={28}
              className={cn(
                "hover:bg-slate-200 dark:hover:bg-sky-950 text-slate-700 dark:text-white rounded-lg p-1 cursor-pointer transition-opacity duration-200",
                !fullyOpen && "opacity-0 pointer-events-none"
              )}
              onClick={toggleSidebar}
            />
            {/* ChevronRight - visible cuando está cerrado */}
            <Icon
              name={chevronRightIcon}
              size={28}
              className={cn(
                "hover:bg-slate-200 dark:hover:bg-sky-950 text-slate-700 dark:text-white rounded-lg p-1 cursor-pointer transition-opacity duration-200 absolute top-0 right-0",
                fullyOpen && "opacity-0 pointer-events-none"
              )}
              onClick={toggleSidebar}
            />
          </div>
        </div>

        {/* Contenido del sidebar */}
        <div className="flex-1 p-4 justify-start flex flex-col ml-0.5 overflow-y-auto">
          <nav>
            <ul className="space-y-2">{renderChildren()}</ul>
          </nav>
        </div>

        {/* Footer */}
        <div className="shrink-0">{footer}</div>
      </div>
  );
}
