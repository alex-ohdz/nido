"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search, Bell, Sun, Moon, X } from "lucide-react";
import { useTheme } from "@/contexts";
import { cn } from "@/lib/utils";

interface TopbarProps {
  isOpen?: boolean;
}

export const Topbar = ({ isOpen = true }: TopbarProps) => {
  const { theme, toggleTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Enfocar el input cuando se abre
  useEffect(() => {
    if (searchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchOpen]);

  // Cerrar al presionar Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
        setSearchValue("");
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [searchOpen]);

  return (
    <div className="bg-slate-100 dark:bg-gray-950/70 border-b border-slate-200 dark:border-gray-800 px-4 py-3 h-16 w-full">
      <div className="flex items-center justify-end gap-4">
        {/* Barra de búsqueda expandible */}
        <div className="relative flex items-center">
          <div
            className={cn(
              "flex items-center transition-all duration-300 ease-in-out overflow-hidden",
              searchOpen ? "w-64" : "w-10"
            )}
          >
            {searchOpen ? (
              <div className="flex items-center w-full bg-slate-200 dark:bg-slate-800 rounded-lg py-1.5 px-3">
                <Search className="w-4 h-4 text-slate-500 dark:text-gray-400 mr-2 shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Buscar..."
                  className="w-full bg-transparent text-sm text-slate-700 dark:text-gray-200 placeholder:text-slate-500 dark:placeholder:text-gray-500 outline-none"
                />
                <button
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchValue("");
                  }}
                  className="ml-2 shrink-0 hover:bg-slate-300 dark:hover:bg-slate-700 rounded p-1 transition-colors"
                >
                  <X className="w-4 h-4 text-slate-600 dark:text-gray-400" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 hover:bg-slate-200 dark:hover:bg-sky-950 rounded-lg transition-colors"
              >
                <Search className="w-5 h-5 text-slate-700 dark:text-gray-300" />
              </button>
            )}
          </div>
        </div>

        <button className="p-2 hover:bg-slate-200 dark:hover:bg-sky-950 rounded-lg transition-colors relative">
          <Bell className="w-5 h-5 text-slate-700 dark:text-gray-300" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 hover:bg-slate-200 dark:hover:bg-sky-950 rounded-lg transition-colors"
        >
          {theme === "dark" ? (
            <Sun className="w-5 h-5 text-slate-700 dark:text-gray-300" />
          ) : (
            <Moon className="w-5 h-5 text-slate-700 dark:text-gray-300" />
          )}
        </button>
      </div>
    </div>
  );
};

export default Topbar;
