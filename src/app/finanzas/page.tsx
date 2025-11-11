"use client";
import { Icon, BackButton } from "@/components/ui";
import { iconsMap } from "@/lib";
import { Account } from "@/features/finanzas";
import { cn } from "@/lib/utils";
import { useState, useCallback, useEffect } from "react";

export default function FinanzasPage() {
  const [open, setOpen] = useState(true); // Sidebar abierto por defecto
  const [fullyOpen, setFullyOpen] = useState(true);

  const toggleSidebar = useCallback(() => {
    if (open) {
      // Cerrando el sidebar
      setFullyOpen(false);
      setTimeout(() => setOpen(false), 150); // Espera a que se oculte el contenido
    } else {
      // Abriendo el sidebar
      setOpen(true);
      setTimeout(() => setFullyOpen(true), 150); // Espera a que se expanda el ancho
    }
  }, [open]);

  return (
    <main className="flex bg-slate-700 min-h-screen">
      <div
        className={cn(
          "bg-gray-950 flex flex-col transition-all duration-300",
          open ? "w-58" : "w-20"
        )}
      >
        <div className="relative flex items-center p-4 border-b border-gray-800 h-16">
          {/* Título - solo visible cuando está abierto */}
          <h1
            className={cn(
              "text-2xl font-bold text-white transition-opacity duration-200 absolute left-4 select-none",
              !fullyOpen && "opacity-0 pointer-events-none"
            )}
          >
            Finanzas
          </h1>

          {/* Contenedor de iconos - siempre en la misma posición */}
          <div className="absolute right-6">
            {/* ChevronLeft - visible cuando está abierto */}
            <Icon
              name={iconsMap.chevronLeft}
              size={28}
              className={cn(
                "hover:bg-sky-950 text-white rounded-lg p-1 cursor-pointer transition-opacity duration-200",
                !fullyOpen && "opacity-0 pointer-events-none"
              )}
              onClick={toggleSidebar}
            />

            {/* ChevronRight - visible cuando está cerrado */}
            <Icon
              name={iconsMap.chevronRight}
              size={28}
              className={cn(
                "hover:bg-sky-950 text-white rounded-lg p-1 cursor-pointer transition-opacity duration-200 absolute top-0 right-0",
                fullyOpen && "opacity-0 pointer-events-none"
              )}
              onClick={toggleSidebar}
            />
          </div>
        </div>

        {/* Contenido del sidebar */}
        <div className="flex-1 p-4">
          {fullyOpen && (
            <div className="text-white space-y-4">
              <ul className="space-y-2">
                <li className="flex items-center gap-3 hover:bg-gray-800 p-2 rounded cursor-pointer">
                  <Icon
                    name={iconsMap.dashboard}
                    size={20}
                    className="text-white"
                  />
                  <p>Dashboard</p>
                </li>
                <li className="flex items-center gap-3 hover:bg-gray-800 p-2 rounded cursor-pointer">
                  <Icon
                    name={iconsMap.finance}
                    size={20}
                    className="text-white"
                  />
                  <p>Cuentas</p>
                </li>
                <li className="flex items-center gap-3 hover:bg-gray-800 p-2 rounded cursor-pointer">
                  <Icon
                    name={iconsMap.arrowLeftRight}
                    size={20}
                    className="text-white"
                  />
                  <p>Transacciones</p>
                </li>
                <li className="flex items-center gap-3 hover:bg-gray-800 p-2 rounded cursor-pointer">
                  <Icon
                    name={iconsMap.pieChart}
                    size={20}
                    className="text-white"
                  />
                  <p>Presupuesto</p>
                </li>
                <li className="flex items-center gap-3 hover:bg-gray-800 p-2 rounded cursor-pointer">
                  <Icon
                    name={iconsMap.savings}
                    size={20}
                    className="text-white"
                  />
                  <p>Ahorros</p>
                </li>
                <li className="flex items-center gap-3 hover:bg-gray-800 p-2 rounded cursor-pointer">
                  <Icon
                    name={iconsMap.settings}
                    size={20}
                    className="text-white"
                  />
                  <p>Configuración</p>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Área de contenido principal */}
      <div className="flex-1 p-6">
        {/* <Account /> */}
        <div className="bg-white rounded-xl border p-8 shadow-sm">
          <p className="text-slate-600 text-center">
            Área de contenido principal
          </p>
        </div>
      </div>
    </main>
  );
}
