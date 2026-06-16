"use client";

import { useState, useRef, useEffect } from "react";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";

export const Topbar = () => {
  const [searchOpen,  setSearchOpen]  = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen && inputRef.current) inputRef.current.focus();
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && searchOpen) { setSearchOpen(false); setSearchValue(""); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  return (
    <div className="bg-zinc-950 border-b border-zinc-800/60 px-5 h-16 w-full flex items-center justify-end gap-1.5">

      {/* Search */}
      <div className="relative flex items-center">
        <div className={`flex items-center transition-all duration-300 overflow-hidden ${searchOpen ? "w-52" : "w-8"}`}>
          {searchOpen ? (
            <div className="flex items-center w-full bg-zinc-800 border border-zinc-700 rounded-lg py-1.5 px-3">
              <Icon name={iconsMap.search} size={13} className="text-zinc-500 mr-2 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Buscar…"
                className="w-full bg-transparent text-xs text-zinc-200 placeholder:text-zinc-600 outline-none"
              />
              <button
                onClick={() => { setSearchOpen(false); setSearchValue(""); }}
                className="ml-2 shrink-0"
              >
                <Icon name={iconsMap.close} size={13} className="text-zinc-600 hover:text-zinc-400 transition-colors" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              className="p-1.5 text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <Icon name={iconsMap.search} size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      <button className="relative p-1.5 text-zinc-500 hover:text-zinc-300 transition-colors">
        <Icon name="lucide:bell" size={15} />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
      </button>

    </div>
  );
};

export default Topbar;
